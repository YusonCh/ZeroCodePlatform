package com.yuson.ZeroCodePlatform.ai.model;

import jdk.jfr.Description;
import lombok.Data;

@Description("生成HTML代码的结果")
@Data
public class HtmlCodeResult {

    @Description("HTML代码")
    private String htmlCode;

    @Description("代码描述")
    private String description;

}

