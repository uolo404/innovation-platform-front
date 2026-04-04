<template>
  <div class="cas-callback-container">
    <div class="callback-content">
      <el-icon class="loading-icon" :size="50">
        <Loading />
      </el-icon>
      <h2>正在验证身份...</h2>
      <p>请稍候</p>
    </div>

    <!-- 账号合并对话框 -->
    <el-dialog
      v-model="showMergeDialog"
      title="账号关联"
      width="500px"
      :close-on-click-modal="false"
    >
      <div class="merge-dialog-content">
        <el-alert
          title="检测到已有本地账号"
          type="info"
          :closable="false"
          show-icon
        >
          <template #default>
            <p>检测到您已有本地账号【{{ duplicateAccount?.realName }}】</p>
            <p>您可以选择关联账号，关联后可以使用统一身份认证或密码两种方式登录</p>
          </template>
        </el-alert>

        <el-form
          ref="mergeFormRef"
          :model="mergeForm"
          :rules="mergeRules"
          label-width="100px"
          style="margin-top: 20px"
        >
          <el-form-item label="本地密码" prop="password">
            <el-input
              v-model="mergeForm.password"
              type="password"
              placeholder="请输入本地账号密码以验证身份"
              show-password
            />
          </el-form-item>
        </el-form>
      </div>

      <template #footer>
        <el-button @click="handleCreateNewAccount">创建新账号</el-button>
        <el-button type="primary" :loading="merging" @click="handleMergeAccount">
          关联账号
        </el-button>
      </template>
    </el-dialog>

    <!-- 完善资料对话框 -->
    <el-dialog
      v-model="showProfileDialog"
      title="完善个人信息"
      width="500px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      :show-close="false"
    >
      <div class="profile-dialog-content">
        <el-alert
          title="首次登录需要完善信息"
          type="warning"
          :closable="false"
          show-icon
          style="margin-bottom: 20px"
        />

        <el-form
          ref="profileFormRef"
          :model="profileForm"
          :rules="profileRules"
          label-width="100px"
        >
          <el-form-item label="邮箱" prop="email">
            <el-input v-model="profileForm.email" placeholder="请输入邮箱" />
          </el-form-item>

          <el-form-item label="手机号" prop="phone">
            <el-input v-model="profileForm.phone" placeholder="请输入手机号" />
          </el-form-item>

          <el-form-item label="学院" prop="collegeId">
            <el-select v-model="profileForm.collegeId" placeholder="请选择学院" style="width: 100%">
              <el-option
                v-for="college in colleges"
                :key="college.id"
                :label="college.name"
                :value="college.id"
              />
            </el-select>
          </el-form-item>

          <el-form-item label="角色" prop="role">
            <el-radio-group v-model="profileForm.role">
              <el-radio label="STUDENT">学生</el-radio>
              <el-radio label="TEACHER">教师</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-form>
      </div>

      <template #footer>
        <el-button type="primary" :loading="completing" @click="handleCompleteProfile">
          提交
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Loading } from '@element-plus/icons-vue'
import { casValidate, casMergeAccount, casCompleteProfile } from '@/api/modules/auth'
import { getAllColleges } from '@/api/modules/college'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const showMergeDialog = ref(false)
const showProfileDialog = ref(false)
const merging = ref(false)
const completing = ref(false)
const colleges = ref([])

const duplicateAccount = ref(null)
const casUserInfo = ref({})

const mergeFormRef = ref(null)
const mergeForm = reactive({
  password: ''
})

const mergeRules = {
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' }
  ]
}

const profileFormRef = ref(null)
const profileForm = reactive({
  email: '',
  phone: '',
  collegeId: null,
  role: 'STUDENT'
})

const profileRules = {
  collegeId: [
    { required: true, message: '请选择学院', trigger: 'change' }
  ],
  role: [
    { required: true, message: '请选择角色', trigger: 'change' }
  ],
  email: [
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ],
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ]
}

onMounted(async () => {
  const ticket = route.query.ticket

  if (!ticket) {
    ElMessage.error('缺少ticket参数')
    router.push('/login')
    return
  }

  try {
    // 验证ticket
    console.log('开始验证ticket:', ticket)
    const res = await casValidate(ticket)
    console.log('验证结果:', res)

    if (res.needMerge) {
      // 需要合并账号
      duplicateAccount.value = res.duplicateAccount
      casUserInfo.value = {
        casUid: res.casUid,
        casName: res.casName
      }
      showMergeDialog.value = true
    } else if (res.needCompleteProfile) {
      // 需要完善资料
      console.log('需要完善资料')
      // 先保存token
      userStore.setToken(res.token)
      userStore.setUser(res.user)

      // 加载学院列表
      console.log('开始加载学院列表')
      await loadColleges()
      console.log('学院列表加载完成，显示对话框')
      showProfileDialog.value = true
    } else {
      // 直接登录成功
      userStore.setToken(res.token)
      userStore.setUser(res.user)
      ElMessage.success('登录成功')
      router.push('/dashboard')
    }
  } catch (error) {
    console.error('CAS登录错误:', error)
    ElMessage.error(error.message || 'CAS登录失败')
    router.push('/login')
  }
})

const loadColleges = async () => {
  try {
    colleges.value = await getAllColleges()
  } catch (error) {
    console.error('加载学院列表失败:', error)
  }
}

const handleMergeAccount = async () => {
  if (!mergeFormRef.value) return

  await mergeFormRef.value.validate(async (valid) => {
    if (valid) {
      merging.value = true
      try {
        const res = await casMergeAccount(
          casUserInfo.value.casUid,
          duplicateAccount.value.realName,
          mergeForm.password
        )

        userStore.setToken(res.token)
        userStore.setUser(res.user)
        ElMessage.success('账号关联成功')
        router.push('/dashboard')
      } catch (error) {
        ElMessage.error(error.message || '账号关联失败')
      } finally {
        merging.value = false
      }
    }
  })
}

const handleCreateNewAccount = async () => {
  showMergeDialog.value = false
  await loadColleges()
  showProfileDialog.value = true
}

const handleCompleteProfile = async () => {
  if (!profileFormRef.value) return

  await profileFormRef.value.validate(async (valid) => {
    if (valid) {
      completing.value = true
      try {
        await casCompleteProfile(profileForm)
        ElMessage.success('信息完善成功')
        router.push('/dashboard')
      } catch (error) {
        ElMessage.error(error.message || '信息完善失败')
      } finally {
        completing.value = false
      }
    }
  })
}
</script>

<style scoped>
.cas-callback-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #1890ff 0%, #096dd9 100%);
}

.callback-content {
  text-align: center;
  color: white;
}

.loading-icon {
  animation: rotate 1.5s linear infinite;
  margin-bottom: 20px;
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.callback-content h2 {
  font-size: 24px;
  margin: 20px 0 10px;
}

.callback-content p {
  font-size: 14px;
  opacity: 0.9;
}

.merge-dialog-content :deep(.el-alert__description) {
  margin-top: 10px;
}

.merge-dialog-content :deep(.el-alert__description p) {
  margin: 5px 0;
}
</style>
