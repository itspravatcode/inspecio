package com.inspecio.notification;

import com.inspecio.config.AppProperties;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.util.StringUtils;

@Configuration
public class MailConfig {

    /**
     * SMTP when {@code spring.mail.host} has a value; otherwise emails go to the log. The explicit
     * text check matters because an empty host (e.g. an unset Docker variable) still makes Spring Boot
     * create a JavaMailSender that cannot deliver anything.
     */
    @Bean
    EmailSender emailSender(ObjectProvider<JavaMailSender> mailSender, AppProperties properties,
            @Value("${spring.mail.host:}") String host) {
        JavaMailSender smtp = StringUtils.hasText(host) ? mailSender.getIfAvailable() : null;
        return smtp != null ? new SmtpEmailSender(smtp, properties.mail().from()) : new LoggingEmailSender();
    }
}
