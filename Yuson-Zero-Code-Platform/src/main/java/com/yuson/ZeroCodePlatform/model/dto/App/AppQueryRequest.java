package com.yuson.ZeroCodePlatform.model.dto.App;

import com.yuson.ZeroCodePlatform.common.PageRequest;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.io.Serializable;

/**
 * 应用查询请求（用户：我的列表、精选列表，支持按名称查询，每页最多 20 条）。
 *
 * @author Yuson
 */
@EqualsAndHashCode(callSuper = true)
@Data
public class AppQueryRequest extends PageRequest implements Serializable {

    /**
     * 应用名称（模糊查询）
     */
    private String appName;

    /**
     * 创建用户 id（我的列表由后端设置）
     */
    private Long userId;

    /**
     * 优先级（精选列表由后端设置，用于筛选精选应用）
     */
    private Integer priority;

    private static final long serialVersionUID = 1L;
}
