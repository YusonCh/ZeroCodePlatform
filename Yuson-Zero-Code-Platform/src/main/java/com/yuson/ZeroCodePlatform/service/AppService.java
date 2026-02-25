package com.yuson.ZeroCodePlatform.service;

import com.mybatisflex.core.paginate.Page;
import com.mybatisflex.core.query.QueryWrapper;
import com.mybatisflex.core.service.IService;
import com.yuson.ZeroCodePlatform.model.dto.App.AppAddRequest;
import com.yuson.ZeroCodePlatform.model.dto.App.AppAdminQueryRequest;
import com.yuson.ZeroCodePlatform.model.dto.App.AppAdminUpdateRequest;
import com.yuson.ZeroCodePlatform.model.dto.App.AppQueryRequest;
import com.yuson.ZeroCodePlatform.model.dto.App.AppUpdateRequest;
import com.yuson.ZeroCodePlatform.model.entity.App;
import com.yuson.ZeroCodePlatform.model.entity.User;
import com.yuson.ZeroCodePlatform.model.vo.AppVO;
import jakarta.servlet.http.HttpServletRequest;
import reactor.core.publisher.Flux;

import java.util.List;

/**
 * 应用 服务层。
 *
 * @author Yuson
 */
public interface AppService extends IService<App> {

    /**
     * 创建应用（用户须填写 initPrompt）
     *
     * @param appAddRequest 创建请求
     * @param request       当前请求
     * @return 新应用 id
     */
    long addApp(AppAddRequest appAddRequest, HttpServletRequest request);

    /**
     * 用户根据 id 修改自己的应用（目前仅支持修改应用名称）
     *
     * @param appUpdateRequest 更新请求
     * @param request          当前请求
     * @return 是否成功
     */
    boolean updateMyApp(AppUpdateRequest appUpdateRequest, HttpServletRequest request);

    /**
     * 用户根据 id 删除自己的应用
     *
     * @param id      应用 id
     * @param request 当前请求
     * @return 是否成功
     */
    boolean deleteMyApp(Long id, HttpServletRequest request);

    /**
     * 删除应用：管理员可删任意，普通用户只能删自己的
     *
     * @param id      应用 id
     * @param request 当前请求
     * @return 是否成功
     */
    boolean deleteApp(Long id, HttpServletRequest request);

    /**
     * 用户根据 id 查看应用详情（仅能查看自己的）
     *
     * @param id      应用 id
     * @param request 当前请求
     * @return 应用 VO，不存在或无权限返回 null
     */
    AppVO getMyAppVO(Long id, HttpServletRequest request);

    /**
     * 分页查询当前用户的应用列表（支持按名称查询，每页最多 20 条）
     *
     * @param appQueryRequest 查询条件
     * @param request         当前请求
     * @return 分页结果
     */
    Page<AppVO> listMyAppByPage(AppQueryRequest appQueryRequest, HttpServletRequest request);

    /**
     * 分页查询精选应用列表（支持按名称查询，每页最多 20 条，按优先级降序）
     *
     * @param appQueryRequest 查询条件
     * @return 分页结果
     */
    Page<AppVO> listFeaturedAppByPage(AppQueryRequest appQueryRequest);

    /**
     * 管理员根据 id 删除任意应用
     *
     * @param id 应用 id
     * @return 是否成功
     */
    boolean adminDeleteApp(Long id);

    /**
     * 管理员根据 id 更新任意应用（支持名称、封面、优先级）
     *
     * @param adminUpdateRequest 更新请求
     * @return 是否成功
     */
    boolean adminUpdateApp(AppAdminUpdateRequest adminUpdateRequest);

    /**
     * 管理员分页查询应用列表（支持除时间外的任何字段查询，每页数量不限）
     *
     * @param adminQueryRequest 查询条件
     * @return 分页结果
     */
    Page<AppVO> listAppByPageForAdmin(AppAdminQueryRequest adminQueryRequest);

    /**
     * 管理员根据 id 查看应用详情
     *
     * @param id 应用 id
     * @return 应用 VO
     */
    AppVO getAppVOById(Long id);

    /**
     * 实体转 VO
     */
    AppVO getAppVO(App app);

    /**
     * 实体列表转 VO 列表
     */
    List<AppVO> getAppVOList(List<App> appList);

    /**
     * 根据查询请求构建 QueryWrapper（我的列表/精选列表/管理员列表共用）
     */
    QueryWrapper getQueryWrapper(AppQueryRequest appQueryRequest);

    /**
     * 用户查询条件构造（我的列表）
     */
    QueryWrapper getMyAppQueryWrapper(Long userId, AppQueryRequest appQueryRequest);

    /**
     * 精选列表查询条件构造（按名称、按优先级降序）
     */
    QueryWrapper getFeaturedAppQueryWrapper(AppQueryRequest appQueryRequest);

    /**
     * 管理员查询条件构造（除时间外的任何字段）
     */
    QueryWrapper getAdminQueryWrapper(AppAdminQueryRequest adminQueryRequest);

    /**
     * 聊天流式生成代码
     *
     * @param appId     应用 id
     * @param message   用户消息
     * @param loginUser 当前登录用户
     * @return 代码内容流
     */
    Flux<String> chatToGenCode(Long appId, String message, User loginUser);
}
