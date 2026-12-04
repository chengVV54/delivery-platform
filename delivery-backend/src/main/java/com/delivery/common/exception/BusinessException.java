package com.delivery.common.exception;

/**
 * 业务异常：业务规则不满足时抛出（如"用户不存在"）
 */
public class BusinessException extends RuntimeException{
    
    private final Integer code;

    public BusinessException(Integer code, String message){
        super(message);
        this.code = code;
    }

    public BusinessException(String message){
        this(500, message);
    }

    public Integer getCode(){
        return code;
    }
}