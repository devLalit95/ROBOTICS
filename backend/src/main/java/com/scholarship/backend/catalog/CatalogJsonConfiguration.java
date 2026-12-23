package com.scholarship.backend.catalog;

import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.hibernate.type.format.jackson.JacksonJsonFormatMapper;
import org.springframework.boot.autoconfigure.jackson.Jackson2ObjectMapperBuilderCustomizer;
import org.springframework.boot.autoconfigure.orm.jpa.HibernatePropertiesCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
class CatalogJsonConfiguration {
    @Bean
    Jackson2ObjectMapperBuilderCustomizer exactJsonDecimals() {
        return builder -> builder.featuresToEnable(DeserializationFeature.USE_BIG_DECIMAL_FOR_FLOATS);
    }

    @Bean
    HibernatePropertiesCustomizer catalogJsonMapper(ObjectMapper objectMapper) {
        return properties -> properties.put("hibernate.type.json_format_mapper", new JacksonJsonFormatMapper(objectMapper));
    }
}
