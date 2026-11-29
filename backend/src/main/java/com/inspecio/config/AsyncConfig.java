package com.inspecio.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;

/** Enables @Async so outgoing email never blocks or fails an API request. */
@Configuration
@EnableAsync
public class AsyncConfig {
}
