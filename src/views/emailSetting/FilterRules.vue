<template>
  <div>
    <div class="page-header">
      <div class="title-section">
        <h2>过滤规则</h2>
        <p>Monitor email list information</p>
      </div>
      <div class="actions">
        <el-button
          type="primary"
          round
          style="background-color: #4f46e5; border: none; font-weight: 600"
          @click="showAddDialog"
        >
          + 添加规则
        </el-button>
      </div>
    </div>

    <div class="table-container">
      <el-table
        :data="filterRulesData"
        style="width: 100%"
        :header-cell-style="{
          background: '#ffffff',
          color: '#0f172a',
          fontWeight: '800',
          borderBottom: 'none',
          fontSize: '15px',
        }"
        :cell-style="{
          borderBottom: '1px solid #f1f5f9',
          padding: '16px 0',
          color: '#475569',
          fontWeight: '500',
        }"
      >
        <el-table-column type="index" label="序号" width="80" align="center" />
        <el-table-column prop="includeSender" label="包含发件人" min-width="130" />
        <el-table-column prop="excludeSender" label="排除发件人" min-width="130" />
        <el-table-column prop="includeSubject" label="包含主题关键词" min-width="150" />
        <el-table-column prop="excludeSubject" label="排除主题关键词" min-width="150" />
        <el-table-column prop="includeBody" label="包含正文关键词" min-width="150" />
        <el-table-column prop="excludeBody" label="排除正文关键词" min-width="150" />
        <el-table-column prop="whitelist" label="白名单发件人" min-width="130" />
        <el-table-column label="操作" width="150" fixed="right" align="center">
          <template #default="scope">
            <el-button
              link
              type="primary"
              style="color: #4f46e5; font-weight: 600"
              @click="handleEdit(scope.row)"
              >编辑</el-button
            >
            <el-button link type="danger" style="font-weight: 600" @click="handleDelete(scope.row)"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="pagination-container">
      <span class="showing-text"> 共 {{ ruleTotal }} 条，10条/页 </span>
      <el-pagination
        background
        layout="prev, pager, next"
        v-model:current-page="currentPage"
        @current-change="handlePageChange"
        :total="ruleTotal"
        :page-size="10"
        class="custom-pagination"
      />
    </div>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑过滤规则' : '添加过滤规则'"
      width="500px"
      center
    >
      <el-form :model="filterData" label-width="110px" style="margin-top: 16px">
        <el-form-item label="包含发件人">
          <el-input v-model="filterData.includeSender" placeholder="例如：@qq.com" />
        </el-form-item>
        <el-form-item label="排除发件人">
          <el-input v-model="filterData.excludeSender" placeholder="例如：spam@qq.com" />
        </el-form-item>
        <el-form-item label="包含主题关键词">
          <el-input v-model="filterData.includeSubject" placeholder="例如：发票,账单" />
        </el-form-item>
        <el-form-item label="排除主题关键词">
          <el-input v-model="filterData.excludeSubject" placeholder="例如：推广" />
        </el-form-item>
        <el-form-item label="包含正文关键词">
          <el-input v-model="filterData.includeBody" placeholder="例如：重要,紧急" />
        </el-form-item>
        <el-form-item label="排除正文关键词">
          <el-input v-model="filterData.excludeBody" placeholder="例如：广告,推广" />
        </el-form-item>
        <el-form-item label="白名单发件人">
          <el-input v-model="filterData.whitelist" placeholder="例如：trusted@example.com" />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button
            type="primary"
            @click="submitForm"
            style="background-color: #4ba6fd; border: none"
            >确定</el-button
          >
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { apiAddConfig, apiQueryConfig, apiDeleteConfig, apiEditConfig } from '@/apis/setting.js'
import { ElMessage, ElMessageBox } from 'element-plus'

const currentPage = ref(1)
const ruleTotal = ref(0)
const filterRulesData = ref([])

const dialogVisible = ref(false)
const isEdit = ref(false)

const filterData = ref({
  includeSender: '',
  excludeSender: '',
  includeSubject: '',
  excludeSubject: '',
  includeBody: '',
  excludeBody: '',
  whitelist: '',
})

const handlePageChange = (val) => {
  currentPage.value = val
  fetchFilterRules()
}

const showAddDialog = () => {
  isEdit.value = false
  filterData.value = {
    includeSender: '',
    excludeSender: '',
    includeSubject: '',
    excludeSubject: '',
    includeBody: '',
    excludeBody: '',
    whitelist: '',
  }
  dialogVisible.value = true
}

const submitForm = async () => {
  const ruleData = {
    include_senders: filterData.value.includeSender || '',
    exclude_senders: filterData.value.excludeSender || '',
    include_subject_keywords: filterData.value.includeSubject || '',
    exclude_subject_keywords: filterData.value.excludeSubject || '',
    include_body_keywords: filterData.value.includeBody || '',
    exclude_body_keywords: filterData.value.excludeBody || '',
    whitelist_senders: filterData.value.whitelist || '',
    whitelist_domains: '',
  }

  const payload = {
    module: 'filter_rule',
    params: {
      userId: Number(localStorage.getItem('userId')),
    },
  }

  if (isEdit.value) {
    payload.params.update_data = ruleData
    if (filterData.value.id) {
      payload.params.where = { id: filterData.value.id }
    }
  } else {
    payload.params = { ...payload.params, ...ruleData }
  }

  try {
    if (isEdit.value) {
      await apiEditConfig(payload)
      ElMessage.success('过滤规则修改成功')
    } else {
      await apiAddConfig(payload)
      ElMessage.success('过滤规则添加成功')
    }
    dialogVisible.value = false
    await fetchFilterRules()
  } catch (error) {
    console.error(error)
    ElMessage.error(error.message || (isEdit.value ? '过滤规则修改失败' : '过滤规则添加失败'))
  }
}

const handleEdit = (row) => {
  filterData.value = {
    id: row.id,
    includeSender: row.includeSender,
    excludeSender: row.excludeSender,
    includeSubject: row.includeSubject,
    excludeSubject: row.excludeSubject,
    includeBody: row.includeBody,
    excludeBody: row.excludeBody,
    whitelist: row.whitelist,
  }
  isEdit.value = true
  dialogVisible.value = true
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除该过滤规则吗?', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
    const payload = {
      module: 'filter_rule',
      params: {
        userId: Number(localStorage.getItem('userId')),
        where: {
          id: row.id,
        },
      },
    }
    await apiDeleteConfig(payload)
    ElMessage.success('过滤规则删除成功')
    await fetchFilterRules()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除过滤规则失败:', error)
      ElMessage.error(error.message || '过滤规则删除失败')
    }
  }
}

const fetchFilterRules = async () => {
  try {
    const userId = Number(localStorage.getItem('userId'))
    const payload = {
      module: 'filter_rule',
      params: {
        userId: userId,
        page: currentPage.value,
      },
    }
    const res = await apiQueryConfig(payload)
    if (res && Array.isArray(res.data)) {
      filterRulesData.value = res.data.map((item) => ({
        id: item.id,
        includeSender: item.include_senders ? item.include_senders.join(', ') : '',
        excludeSender: item.exclude_senders ? item.exclude_senders.join(', ') : '',
        includeSubject: item.include_subject_keywords
          ? item.include_subject_keywords.join(', ')
          : '',
        excludeSubject: item.exclude_subject_keywords
          ? item.exclude_subject_keywords.join(', ')
          : '',
        includeBody: item.include_body_keywords ? item.include_body_keywords.join(', ') : '',
        excludeBody: item.exclude_body_keywords ? item.exclude_body_keywords.join(', ') : '',
        whitelist: item.whitelist_senders ? item.whitelist_senders.join(', ') : '',
      }))
      ruleTotal.value = res.pagination?.total || res.data.length
    } else {
      filterRulesData.value = []
      ruleTotal.value = 0
    }
  } catch (error) {
    console.error('获取过滤规则列表失败:', error)
    ElMessage.error(error.message || '获取过滤规则列表失败')
  }
}

onMounted(() => {
  fetchFilterRules()
})
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
}

.title-section h2 {
  margin: 0 0 8px 0;
  font-size: 28px;
  font-weight: 800;
  color: #0f172a;
}

.title-section p {
  margin: 0;
  color: #94a3b8;
  font-weight: 500;
  font-size: 14px;
}

.actions {
  display: flex;
  align-items: center;
}

.table-container {
  margin-bottom: 24px;
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.02);
}

.pagination-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 32px;
}

.showing-text {
  color: #64748b;
  font-size: 14px;
  font-weight: 700;
}

:deep(.el-pagination.is-background .el-pager li:not(.is-disabled).is-active) {
  background-color: #4f46e5;
}

:deep(.el-pagination.is-background .btn-next),
:deep(.el-pagination.is-background .btn-prev) {
  background-color: #94a3b8;
  color: white;
  border-radius: 4px;
  padding: 0 16px;
  font-weight: 600;
}

:deep(.el-pagination.is-background .btn-next) {
  background-color: #4f46e5;
}

:deep(.el-table__row) {
  transition: all 0.3s ease;
}

:deep(.el-table__row:hover),
:deep(.el-table__row.is-active-row) {
  background-color: #f8fafc !important;
  box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
  transform: translateY(-2px);
  z-index: 1;
  position: relative;
  border-radius: 8px;
}

:deep(.el-input__inner) {
  font-weight: normal !important;
}

:deep(.el-dialog__header) {
  border-bottom: 1px solid #f0f0f0;
  margin-right: 0;
  padding-bottom: 16px;
}

:deep(.el-dialog__title) {
  font-weight: bold;
  color: #333;
}

:deep(.el-dialog__footer) {
  border-top: 1px solid #f0f0f0;
  padding-top: 16px;
  margin-top: 10px;
}

@media screen and (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }

  .actions {
    width: 100%;
    flex-wrap: wrap;
    gap: 12px;
  }

  .table-container {
    overflow-x: auto;
  }

  .pagination-container {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  :deep(.el-dialog) {
    width: 90% !important;
  }

  :deep(.el-form-item) {
    flex-direction: column;
    align-items: flex-start;
    margin-bottom: 16px;
  }

  :deep(.el-form-item__label) {
    text-align: left;
    width: 100% !important;
    padding-bottom: 8px;
  }

  :deep(.el-form-item__content) {
    margin-left: 0 !important;
  }
}
</style>
