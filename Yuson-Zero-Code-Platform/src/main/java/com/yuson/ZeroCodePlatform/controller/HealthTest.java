package com.yuson.ZeroCodePlatform.controller;

import com.yuson.ZeroCodePlatform.common.BaseResponse;
import com.yuson.ZeroCodePlatform.common.ResultUtils;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/health")
@CrossOrigin(origins = "http://localhost:5173")
public class HealthTest {

    @GetMapping("/")
    public BaseResponse<String> healthCheck() {
        return ResultUtils.success( "ok");
    }
}
