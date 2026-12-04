package com.delivery.common.exception;

import com.delivery.common.Result;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * 全局异常处理器：把异常翻译成统一的 Result JSON
 */
@RestControllerAdvice 
public class GlobalExceptionHandler{

    @ExceptionHandler(BusinessException.class)
    public Result<Void> handleBusinessException(BusinessException e){
        return Result.error(e.getCode(), e.getMessage());
    }
}