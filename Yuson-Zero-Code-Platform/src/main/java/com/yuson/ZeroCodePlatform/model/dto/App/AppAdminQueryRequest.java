package com.yuson.ZeroCodePlatform.model.dto.App;

import com.yuson.ZeroCodePlatform.common.PageRequest;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.io.Serializable;

/**
 * 应用管理员查询请求（支持除时间外的任何字段查询，每页数量不限）。
 *
 * @author Yuson
 */
@EqualsAndHashCode(callSuper = true)
@Data
public class AppAdminQueryRequest extends PageRequest implements Serializable {

    /**
     * 应用 id
     */
    private Long id;

    /**
     * 应用名称（模糊）
     */
    private String appName;

    /**
     * 应用封面
     */
    private String cover;

    /**
     * 初始化 prompt（模糊）
     */
    private String initPrompt;

    /**
     * 创建用户 id
     */
    private Long userId;

    /**
     * 优先级
     */
    private Integer priority;

    /**
     * 代码生成类型
     */
    private String codeGenType;

    private static final long serialVersionUID = 1L;
}
