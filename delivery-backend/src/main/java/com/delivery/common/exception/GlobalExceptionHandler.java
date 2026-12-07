package com.delivery.common.exception;

import com.delivery.common.Result;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.bind.MethodArgumentNotValidException;

/**
 * 全局异常处理器：把异常翻译成统一的 Result JSON
 */
@RestControllerAdvice 
public class GlobalExceptionHandler{

    @ExceptionHandler(BusinessException.class)
    public Result<Void> handleBusinessException(BusinessException e){
        return Result.error(e.getCode(), e.getMessage());
    }
    
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public Result<Void> handleValidException(MethodArgumentNotValidException e) {
        // 校验结果里可能有多个字段错误，先取第一条
        String message = e.getBindingResult()
                        .getFieldErrors()
                        .get(0)
                        .getDefaultMessage();
        return Result.error(400, message);
    }
}