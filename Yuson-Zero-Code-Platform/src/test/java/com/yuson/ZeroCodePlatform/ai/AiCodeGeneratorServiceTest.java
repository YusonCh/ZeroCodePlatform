package com.yuson.ZeroCodePlatform.ai;

import com.yuson.ZeroCodePlatform.ai.model.HtmlCodeResult;
import com.yuson.ZeroCodePlatform.ai.model.MultiFileCodeResult;
import jakarta.annotation.Resource;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import reactor.core.publisher.Flux;

@SpringBootTest
class AiCodeGeneratorServiceTest {

    @Resource
    private AiCodeGeneratorService aiCodeGeneratorService;

    @Test
    void generateHtmlCode() {
        Flux<String> result = aiCodeGeneratorService.generateHtmlCodeStream("做个程序员鱼皮的工作记录小工具");
        Assertions.assertNotNull(result);
    }

    @Test
    void generateMultiFileCode() {
        Flux<String> multiFileCode = aiCodeGeneratorService.generateMultiFileCodeStream("做个程序员鱼皮的留言板");
        Assertions.assertNotNull(multiFileCode);
    }



}

