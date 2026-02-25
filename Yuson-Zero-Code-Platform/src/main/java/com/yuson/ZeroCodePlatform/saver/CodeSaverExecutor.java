package com.yuson.ZeroCodePlatform.saver;

import com.yuson.ZeroCodePlatform.ai.model.HtmlCodeResult;
import com.yuson.ZeroCodePlatform.ai.model.MultiFileCodeResult;
import com.yuson.ZeroCodePlatform.exception.BusinessException;
import com.yuson.ZeroCodePlatform.exception.ErrorCode;
import com.yuson.ZeroCodePlatform.model.enums.CodeGenTypeEnum;

import java.io.File;

/**
 * 代码文件保存执行器
 * 根据代码生成类型执行相应的保存逻辑
 *
 * @author yupi
 */
public class CodeSaverExecutor {

    private static final HtmlCodeSaverTemplate htmlCodeFileSaver = new HtmlCodeSaverTemplate();

    private static final MultiFileCodeSaverTemplate multiFileCodeFileSaver = new MultiFileCodeSaverTemplate();

    /**
     * 执行代码保存（使用 appId）
     *
     * @param codeResult  代码结果对象
     * @param codeGenType 代码生成类型
     * @param appId       应用 ID
     * @return 保存的目录
     */
    public static File executeSaver(Object codeResult, CodeGenTypeEnum codeGenType, Long appId) {
        return switch (codeGenType) {
            case HTML -> htmlCodeFileSaver.saveCode((HtmlCodeResult) codeResult, appId);
            case MULTI_FILE -> multiFileCodeFileSaver.saveCode((MultiFileCodeResult) codeResult, appId);
            default -> throw new BusinessException(ErrorCode.SYSTEM_ERROR, "不支持的代码生成类型: " + codeGenType);
        };
    }

}
