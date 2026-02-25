package com.yuson.ZeroCodePlatform.service.impl;

import cn.hutool.core.bean.BeanUtil;
import cn.hutool.core.collection.CollUtil;
import cn.hutool.core.util.StrUtil;
import com.mybatisflex.core.paginate.Page;
import com.mybatisflex.core.query.QueryWrapper;
import com.mybatisflex.spring.service.impl.ServiceImpl;
import com.yuson.ZeroCodePlatform.Constant.AppConstant;
import com.yuson.ZeroCodePlatform.Constant.UserConstant;
import com.yuson.ZeroCodePlatform.core.AiCodeGeneratorFacade;
import com.yuson.ZeroCodePlatform.exception.BusinessException;
import com.yuson.ZeroCodePlatform.exception.ErrorCode;
import com.yuson.ZeroCodePlatform.mapper.AppMapper;
import com.yuson.ZeroCodePlatform.model.dto.App.AppAddRequest;
import com.yuson.ZeroCodePlatform.model.dto.App.AppAdminQueryRequest;
import com.yuson.ZeroCodePlatform.model.dto.App.AppAdminUpdateRequest;
import com.yuson.ZeroCodePlatform.model.dto.App.AppQueryRequest;
import com.yuson.ZeroCodePlatform.model.dto.App.AppUpdateRequest;
import com.yuson.ZeroCodePlatform.model.entity.App;
import com.yuson.ZeroCodePlatform.model.entity.User;
import com.yuson.ZeroCodePlatform.model.enums.CodeGenTypeEnum;
import com.yuson.ZeroCodePlatform.model.vo.AppVO;
import com.yuson.ZeroCodePlatform.service.AppService;
import com.yuson.ZeroCodePlatform.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Flux;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

/**
 * 应用 服务层实现。
 *
 * @author Yuson
 */
@Service
public class AppServiceImpl extends ServiceImpl<AppMapper, App> implements AppService {

    @Autowired
    private UserService userService;

    @Autowired
    private AiCodeGeneratorFacade aiCodeGeneratorFacade;

    @Override
    public long addApp(AppAddRequest appAddRequest, HttpServletRequest request) {
        if (appAddRequest == null || StrUtil.isBlank(appAddRequest.getInitPrompt())) {
            throw new BusinessException(ErrorCode.PARAMS_ERROR, "initPrompt 必填");
        }
        User loginUser = userService.getLoginUser(request);
        App app = new App();
        app.setAppName(StrUtil.isNotBlank(appAddRequest.getAppName()) ? appAddRequest.getAppName() : "未命名应用");
        app.setInitPrompt(appAddRequest.getInitPrompt().trim());
        app.setUserId(loginUser.getId());
        boolean result = save(app);
        if (!result) {
            throw new BusinessException(ErrorCode.OPERATION_ERROR, "创建应用失败");
        }
        return app.getId();
    }

    @Override
    public boolean updateMyApp(AppUpdateRequest appUpdateRequest, HttpServletRequest request) {
        if (appUpdateRequest == null || appUpdateRequest.getId() == null) {
            throw new BusinessException(ErrorCode.PARAMS_ERROR);
        }
        User loginUser = userService.getLoginUser(request);
        App app = getById(appUpdateRequest.getId());
        if (app == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND_ERROR, "应用不存在");
        }
        if (!app.getUserId().equals(loginUser.getId())) {
            throw new BusinessException(ErrorCode.NO_AUTH_ERROR, "只能修改自己的应用");
        }
        if (StrUtil.isNotBlank(appUpdateRequest.getAppName())) {
            app.setAppName(appUpdateRequest.getAppName().trim());
        }
        return updateById(app);
    }

    @Override
    public boolean deleteMyApp(Long id, HttpServletRequest request) {
        if (id == null || id <= 0) {
            throw new BusinessException(ErrorCode.PARAMS_ERROR);
        }
        User loginUser = userService.getLoginUser(request);
        App app = getById(id);
        if (app == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND_ERROR, "应用不存在");
        }
        if (!app.getUserId().equals(loginUser.getId())) {
            throw new BusinessException(ErrorCode.NO_AUTH_ERROR, "只能删除自己的应用");
        }
        return removeById(id);
    }

    @Override
    public boolean deleteApp(Long id, HttpServletRequest request) {
        User loginUser = userService.getLoginUser(request);
        if (UserConstant.ADMIN_ROLE.equals(loginUser.getUserRole())) {
            return adminDeleteApp(id);
        }
        return deleteMyApp(id, request);
    }

    @Override
    public AppVO getMyAppVO(Long id, HttpServletRequest request) {
        if (id == null || id <= 0) {
            throw new BusinessException(ErrorCode.PARAMS_ERROR);
        }
        User loginUser = userService.getLoginUser(request);
        App app = getById(id);
        if (app == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND_ERROR, "应用不存在");
        }
        if (!app.getUserId().equals(loginUser.getId())) {
            throw new BusinessException(ErrorCode.NO_AUTH_ERROR, "只能查看自己的应用");
        }
        return getAppVO(app);
    }

    @Override
    public Page<AppVO> listMyAppByPage(AppQueryRequest appQueryRequest, HttpServletRequest request) {
        User loginUser = userService.getLoginUser(request);
        long pageNum = appQueryRequest.getPageNum();
        long pageSize = Math.min(appQueryRequest.getPageSize(), AppConstant.MAX_PAGE_SIZE);
        if (pageSize <= 0) {
            pageSize = 10;
        }
        QueryWrapper queryWrapper = getMyAppQueryWrapper(loginUser.getId(), appQueryRequest);
        Page<App> appPage = page(Page.of(pageNum, pageSize), queryWrapper);
        Page<AppVO> voPage = new Page<>(pageNum, pageSize, appPage.getTotalRow());
        voPage.setRecords(getAppVOList(appPage.getRecords()));
        return voPage;
    }

    @Override
    public Page<AppVO> listFeaturedAppByPage(AppQueryRequest appQueryRequest) {
        long pageNum = appQueryRequest.getPageNum();
        long pageSize = Math.min(appQueryRequest.getPageSize(), AppConstant.MAX_PAGE_SIZE);
        if (pageSize <= 0) {
            pageSize = 10;
        }
        QueryWrapper queryWrapper = getFeaturedAppQueryWrapper(appQueryRequest);
        Page<App> appPage = page(Page.of(pageNum, pageSize), queryWrapper);
        Page<AppVO> voPage = new Page<>(pageNum, pageSize, appPage.getTotalRow());
        voPage.setRecords(getAppVOList(appPage.getRecords()));
        return voPage;
    }

    @Override
    public boolean adminDeleteApp(Long id) {
        if (id == null || id <= 0) {
            throw new BusinessException(ErrorCode.PARAMS_ERROR);
        }
        App app = getById(id);
        if (app == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND_ERROR, "应用不存在");
        }
        return removeById(id);
    }

    @Override
    public boolean adminUpdateApp(AppAdminUpdateRequest adminUpdateRequest) {
        if (adminUpdateRequest == null || adminUpdateRequest.getId() == null) {
            throw new BusinessException(ErrorCode.PARAMS_ERROR);
        }
        App app = getById(adminUpdateRequest.getId());
        if (app == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND_ERROR, "应用不存在");
        }
        if (StrUtil.isNotBlank(adminUpdateRequest.getAppName())) {
            app.setAppName(adminUpdateRequest.getAppName().trim());
        }
        if (adminUpdateRequest.getCover() != null) {
            app.setCover(adminUpdateRequest.getCover());
        }
        if (adminUpdateRequest.getPriority() != null) {
            app.setPriority(adminUpdateRequest.getPriority());
        }
        return updateById(app);
    }

    @Override
    public Page<AppVO> listAppByPageForAdmin(AppAdminQueryRequest adminQueryRequest) {
        long pageNum = adminQueryRequest.getPageNum();
        long pageSize = adminQueryRequest.getPageSize() > 0 ? adminQueryRequest.getPageSize() : 10;
        QueryWrapper queryWrapper = getAdminQueryWrapper(adminQueryRequest);
        Page<App> appPage = page(Page.of(pageNum, pageSize), queryWrapper);
        Page<AppVO> voPage = new Page<>(pageNum, pageSize, appPage.getTotalRow());
        voPage.setRecords(getAppVOList(appPage.getRecords()));
        return voPage;
    }

    @Override
    public AppVO getAppVOById(Long id) {
        if (id == null || id <= 0) {
            throw new BusinessException(ErrorCode.PARAMS_ERROR);
        }
        App app = getById(id);
        if (app == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND_ERROR, "应用不存在");
        }
        return getAppVO(app);
    }

    @Override
    public AppVO getAppVO(App app) {
        if (app == null) {
            return null;
        }
        AppVO vo = new AppVO();
        BeanUtil.copyProperties(app, vo);
        return vo;
    }

    @Override
    public List<AppVO> getAppVOList(List<App> appList) {
        if (CollUtil.isEmpty(appList)) {
            return new ArrayList<>();
        }
        return appList.stream().map(this::getAppVO).collect(Collectors.toList());
    }

    @Override
    public QueryWrapper getQueryWrapper(AppQueryRequest appQueryRequest) {
        if (appQueryRequest == null) {
            return QueryWrapper.create().orderBy("updateTime", false);
        }
        QueryWrapper q = QueryWrapper.create();
        if (appQueryRequest.getUserId() != null) {
            q.eq("userId", appQueryRequest.getUserId());
        }
        if (appQueryRequest.getPriority() != null) {
            q.eq("priority", appQueryRequest.getPriority());
        }
        if (StrUtil.isNotBlank(appQueryRequest.getAppName())) {
            q.like("appName", appQueryRequest.getAppName().trim());
        }
        String sortField = StrUtil.isNotBlank(appQueryRequest.getSortField())
                ? appQueryRequest.getSortField() : "updateTime";
        boolean asc = "ascend".equals(appQueryRequest.getSortOrder());
        q.orderBy(sortField, asc);
        return q;
    }

    @Override
    public QueryWrapper getMyAppQueryWrapper(Long userId, AppQueryRequest appQueryRequest) {
        QueryWrapper q = QueryWrapper.create().eq("userId", userId);
        if (appQueryRequest != null && StrUtil.isNotBlank(appQueryRequest.getAppName())) {
            q.like("appName", appQueryRequest.getAppName().trim());
        }
        String sortField = appQueryRequest != null && StrUtil.isNotBlank(appQueryRequest.getSortField())
                ? appQueryRequest.getSortField() : "updateTime";
        boolean asc = appQueryRequest != null && "ascend".equals(appQueryRequest.getSortOrder());
        q.orderBy(sortField, asc);
        return q;
    }

    @Override
    public QueryWrapper getFeaturedAppQueryWrapper(AppQueryRequest appQueryRequest) {
        QueryWrapper q = QueryWrapper.create();
        if (appQueryRequest != null && StrUtil.isNotBlank(appQueryRequest.getAppName())) {
            q.like("appName", appQueryRequest.getAppName().trim());
        }
        q.orderBy("priority", false).orderBy("updateTime", false);
        return q;
    }

    @Override
    public QueryWrapper getAdminQueryWrapper(AppAdminQueryRequest req) {
        if (req == null) {
            return QueryWrapper.create().orderBy("updateTime", false);
        }
        QueryWrapper q = QueryWrapper.create();
        if (req.getId() != null) {
            q.eq("id", req.getId());
        }
        if (StrUtil.isNotBlank(req.getAppName())) {
            q.like("appName", req.getAppName().trim());
        }
        if (StrUtil.isNotBlank(req.getCover())) {
            q.like("cover", req.getCover().trim());
        }
        if (StrUtil.isNotBlank(req.getInitPrompt())) {
            q.like("initPrompt", req.getInitPrompt().trim());
        }
        if (req.getUserId() != null) {
            q.eq("userId", req.getUserId());
        }
        if (req.getPriority() != null) {
            q.eq("priority", req.getPriority());
        }
        if (StrUtil.isNotBlank(req.getCodeGenType())) {
            q.eq("codeGenType", req.getCodeGenType());
        }
        String sortField = StrUtil.isNotBlank(req.getSortField()) ? req.getSortField() : "updateTime";
        boolean asc = "ascend".equals(req.getSortOrder());
        q.orderBy(sortField, asc);
        return q;
    }

    @Override
    public Flux<String> chatToGenCode(Long appId, String message, User loginUser) {
        com.yuson.ZeroCodePlatform.exception.ThrowUtils.throwIf(appId == null || appId <= 0, ErrorCode.PARAMS_ERROR, "应用 ID 不能为空");
        com.yuson.ZeroCodePlatform.exception.ThrowUtils.throwIf(StrUtil.isBlank(message), ErrorCode.PARAMS_ERROR, "用户消息不能为空");
        App app = getById(appId);
        com.yuson.ZeroCodePlatform.exception.ThrowUtils.throwIf(app == null, ErrorCode.NOT_FOUND_ERROR, "应用不存在");
        CodeGenTypeEnum codeGenTypeEnum = CodeGenTypeEnum.getEnumByValue(app.getCodeGenType());
        com.yuson.ZeroCodePlatform.exception.ThrowUtils.throwIf(codeGenTypeEnum == null, ErrorCode.PARAMS_ERROR, "应用代码生成类型未配置");
        return aiCodeGeneratorFacade.generateAndSaveCodeStream(message, codeGenTypeEnum, appId);
    }
}
