<template>
  <el-dialog
    :model-value="visible"
    :title="dialogTitle"
    width="520px"
    :close-on-click-modal="false"
    @update:model-value="handleVisibleChange"
    @closed="handleClosed"
  >
    <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
      <el-form-item label="书名" prop="title">
        <el-input v-model="form.title" placeholder="请输入书名" maxlength="50" />
      </el-form-item>
      <el-form-item label="作者" prop="author">
        <el-input v-model="form.author" placeholder="请输入作者" />
      </el-form-item>
      <el-form-item label="价格" prop="price">
        <el-input-number v-model="form.price" :min="0" :precision="2" :step="1" class="w-full" />
      </el-form-item>
      <el-form-item label="库存" prop="stock">
        <el-input-number v-model="form.stock" :min="0" :step="1" step-strictly class="w-full" />
      </el-form-item>
      <el-form-item label="分类" prop="categoryId">
        <el-select v-model="form.categoryId" placeholder="请选择分类" class="w-full">
          <el-option
            v-for="cate in categories"
            :key="cate.id"
            :label="cate.name"
            :value="cate.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="封面" prop="cover">
        <el-input v-model="form.cover" placeholder="输入封面图片 URL（上传暂以 URL 代替）" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="handleCancel">取消</el-button>
      <el-button type="primary" @click="handleSubmit">确定</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { validateBookForm } from '@/utils/validators'

const props = defineProps({
  /** v-model 控制显隐 */
  visible: {
    type: Boolean,
    default: false,
  },
  /** 编辑时传入完整行数据，新增时为空对象 */
  formData: {
    type: Object,
    default: () => ({}),
  },
  /** 分类选项 */
  categories: {
    type: Array,
    default: () => [],
  },
})

const emit = defineEmits(['update:visible', 'submit'])

const formRef = ref(null)

const dialogTitle = computed(() =>
  props.formData && props.formData.id ? '编辑图书' : '新增图书',
)

const form = reactive({
  id: undefined,
  title: '',
  author: '',
  price: undefined,
  stock: undefined,
  categoryId: undefined,
  cover: '',
})

const rules = {
  title: [
    { required: true, message: '请输入书名', trigger: 'blur' },
    { min: 2, max: 50, message: '书名长度需在 2 到 50 个字符之间', trigger: 'blur' },
  ],
  author: [{ required: true, message: '请输入作者', trigger: 'blur' }],
  price: [
    { required: true, message: '请输入价格', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (Number(value) <= 0) callback(new Error('价格必须大于 0'))
        else callback()
      },
      trigger: 'blur',
    },
  ],
  stock: [
    { required: true, message: '请输入库存', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (!Number.isInteger(Number(value)) || Number(value) < 0) {
          callback(new Error('库存必须为非负整数'))
        } else callback()
      },
      trigger: 'blur',
    },
  ],
}

// 打开时回填表单
watch(
  () => props.visible,
  (val) => {
    if (val) {
      Object.assign(form, {
        id: undefined,
        title: '',
        author: '',
        price: undefined,
        stock: undefined,
        categoryId: undefined,
        cover: '',
        ...props.formData,
      })
    }
  },
  { immediate: true },
)

function handleVisibleChange(val) {
  emit('update:visible', val)
}

/** 关闭时重置表单与校验状态 */
function handleClosed() {
  formRef.value?.resetFields()
  Object.assign(form, {
    id: undefined,
    title: '',
    author: '',
    price: undefined,
    stock: undefined,
    categoryId: undefined,
    cover: '',
  })
}

function handleCancel() {
  emit('update:visible', false)
}

async function handleSubmit() {
  // el-form 即时校验 + 纯函数最终把关（双保险，且纯函数可被单元测试覆盖）
  const { valid, errors } = validateBookForm(form)
  if (!valid) {
    if (formRef.value) {
      const field = Object.keys(errors)[0]
      formRef.value.scrollToField?.(field)
    }
    return
  }
  emit('submit', { ...form })
}
</script>

<script>
export default { name: 'BookForm' }
</script>

<style scoped>
.w-full {
  width: 100%;
}
</style>
