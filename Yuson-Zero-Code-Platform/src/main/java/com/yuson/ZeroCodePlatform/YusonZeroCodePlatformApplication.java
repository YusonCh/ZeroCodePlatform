package com.yuson.ZeroCodePlatform;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@MapperScan("com.yuson.ZeroCodePlatform.mapper")
public class YusonZeroCodePlatformApplication {
    public static void main(String[] args) {
        SpringApplication.run(YusonZeroCodePlatformApplication.class, args);
    }

}
