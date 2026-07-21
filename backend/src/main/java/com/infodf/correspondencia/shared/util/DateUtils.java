package com.infodf.correspondencia.shared.util;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

public final class DateUtils {

    public static final DateTimeFormatter FOLIO_FORMATTER = DateTimeFormatter.ofPattern("yyyy/MM/dd");

    private DateUtils() {
    }

    public static String format(LocalDateTime date) {
        return date != null ? date.format(FOLIO_FORMATTER) : null;
    }
}
