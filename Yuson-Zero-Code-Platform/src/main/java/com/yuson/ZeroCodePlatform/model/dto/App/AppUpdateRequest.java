package com.yuson.ZeroCodePlatform.model.dto.App;

import lombok.Data;

import java.io.Serializable;

/**
 * 应用更新请求（用户仅可修改应用名称）。
 *
 * @author Yuson
 */
@Data
public class AppUpdateRequest implements Serializable {

    /**
     * 应用 id
     */
    private Long id;

    /**
     * 应用名称
     */
    private String appName;

    private static final long serialVersionUID = 1L;
}
