/**
 * 认证相关 API
 */
import { get, post, handleResponse } from '../request'

/**
 * 用户登录
 * @param {string} username - 用户名
 * @param {string} password - 密码
 */
export function login(username, password) {
  return handleResponse(post('/auth/login', { username, password }))
}

/**
 * 用户注册
 * @param {object} registerData - 注册数据
 */
export function register(registerData) {
  return handleResponse(post('/auth/register', registerData))
}

/**
 * 用户登出
 */
export function logout() {
  return handleResponse(post('/auth/logout'))
}

/**
 * 刷新 Token
 */
export function refreshToken() {
  return handleResponse(post('/auth/refresh'))
}

/**
 * 获取当前用户信息
 */
export function getCurrentUser() {
  return handleResponse(get('/users/me'))
}

/**
 * 获取CAS功能状态
 */
export function getCasStatus() {
  return handleResponse(get('/auth/cas/status'))
}

/**
 * CAS登录（重定向到CAS服务器）
 */
export function casLogin() {
  window.location.href = '/api/auth/cas/login'
}

/**
 * CAS回调验证ticket
 */
export function casValidate(ticket) {
  return handleResponse(get('/auth/cas/validate', { ticket }))
}

/**
 * 合并本地账号
 */
export function casMergeAccount(casUid, realName, password) {
  return handleResponse(post('/auth/cas/merge-with-name', null, {
    params: { casUid, realName, password }
  }))
}

/**
 * 完善用户资料
 */
export function casCompleteProfile(profileData) {
  return handleResponse(post('/auth/cas/complete-profile', profileData))
}
