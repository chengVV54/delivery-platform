package com.delivery.service.impl;

import com.delivery.entity.User;
import com.delivery.mapper.UserMapper;
import com.delivery.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.delivery.common.exception.BusinessException;
import java.time.LocalDateTime;
import com.delivery.dto.UserCreateRequest;
import java.util.List;

/**
 * 用户业务实现类
 * UserServiceImpl
 */
@Service
public class UserServiceImpl implements UserService {
    
    @Autowired
    private UserMapper userMapper;

    @Override 
    public List<User> getUserList(){
        // 目前直接调用 Mapper 获取假数据
        // 以后业务复杂了，可以在这里加脱敏、权限校验等逻辑
        return userMapper.selectAll();
    }

    @Override 
    public User getUserById(Long id){

        User user = userMapper.selectById(id);
        
        if(user == null){
            throw new BusinessException(404, "用户不存在");
        }
        return user;
    }

    @Override
    public User createUser(UserCreateRequest request){
        User user = new User();
        user.setUsername(request.getUsername());
        user.setPhone(request.getPhone());
        user.setCreateTime(LocalDateTime.now());

        return userMapper.insert(user);
    }
}
