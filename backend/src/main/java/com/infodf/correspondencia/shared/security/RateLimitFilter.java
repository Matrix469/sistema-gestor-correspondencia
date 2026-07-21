package com.infodf.correspondencia.shared.security;

import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import io.github.bucket4j.Refill;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Duration;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Rate limiting por IP con token bucket (Bucket4j).
 * - Login ({@code /api/auth/**}): estricto, anti-fuerza-bruta.
 * - Resto: límite global por IP.
 *
 * Buckets en memoria: adecuado para instancia única (alcance del sistema).
 * TODO: si se escalan instancias, migrar a backend distribuido (Redis) vía Bucket4j.
 */
@Component
public class RateLimitFilter extends OncePerRequestFilter {

    private final ConcurrentHashMap<String, Bucket> loginBuckets = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, Bucket> globalBuckets = new ConcurrentHashMap<>();

    @Value("${app.ratelimit.login.capacity:10}")
    private int loginCapacity;

    @Value("${app.ratelimit.login.refill-tokens:10}")
    private int loginRefillTokens;

    @Value("${app.ratelimit.login.refill-period-seconds:60}")
    private int loginRefillPeriod;

    @Value("${app.ratelimit.global.capacity:120}")
    private int globalCapacity;

    @Value("${app.ratelimit.global.refill-tokens:120}")
    private int globalRefillTokens;

    @Value("${app.ratelimit.global.refill-period-seconds:60}")
    private int globalRefillPeriod;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        String ip = resolverIp(request);
        String path = request.getRequestURI();

        Bucket bucket = path.startsWith("/api/auth/")
                ? loginBuckets.computeIfAbsent(ip, k -> buildLoginBucket())
                : globalBuckets.computeIfAbsent(ip, k -> buildGlobalBucket());

        if (bucket.tryConsume(1)) {
            response.setHeader("X-Rate-Limit-Remaining", String.valueOf(bucket.getAvailableTokens()));
            filterChain.doFilter(request, response);
        } else {
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            response.getWriter().write(
                    "{\"status\":429,\"message\":\"Demasiadas solicitudes. Intente más tarde.\"}");
        }
    }

    private Bucket buildLoginBucket() {
        Bandwidth limit = Bandwidth.classic(loginCapacity,
                Refill.greedy(loginRefillTokens, Duration.ofSeconds(loginRefillPeriod)));
        return Bucket.builder().addLimit(limit).build();
    }

    private Bucket buildGlobalBucket() {
        Bandwidth limit = Bandwidth.classic(globalCapacity,
                Refill.greedy(globalRefillTokens, Duration.ofSeconds(globalRefillPeriod)));
        return Bucket.builder().addLimit(limit).build();
    }

    /** Considera proxies inversos (X-Forwarded-For / X-Real-IP); fallback a remoteAddr. */
    private String resolverIp(HttpServletRequest request) {
        String xff = request.getHeader("X-Forwarded-For");
        if (xff != null && !xff.isBlank()) {
            return xff.split(",")[0].trim();
        }
        String xReal = request.getHeader("X-Real-IP");
        if (xReal != null && !xReal.isBlank()) {
            return xReal.trim();
        }
        return request.getRemoteAddr();
    }
}
