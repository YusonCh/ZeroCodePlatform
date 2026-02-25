package com.yuson.ZeroCodePlatform.model.dto.App;

import lombok.Data;

import java.io.Serializable;

/**
 * 应用创建请求（用户创建应用须填写 initPrompt）。
 *
 * @author Yuson
 */
@Data
public class AppAddRequest implements Serializable {

    /**
     * 应用名称
     */
    private String appName;

    /**
     * 应用初始化的 prompt（必填）
     */
    private String initPrompt;

    private static final long serialVersionUID = 1L;
}
