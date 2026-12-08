<template>
  <div>
    <el-table :data="tableData" style="width: 100%">
      <el-table-column prop="id" label="商品ID" width="100"></el-table-column>
      <el-table-column prop="name" label="名称"></el-table-column>
      <el-table-column prop="price" label="价格"></el-table-column>
      <el-table-column prop="stock" label="库存"></el-table-column>
      <el-table-column label="操作">
        <template slot-scope="scope">
          <el-button size="mini" @click="handleEdit(scope.row)">编辑</el-button>
          <el-button size="mini" type="danger" @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  name: 'GoodsTable',
  data() {
    return {
      tableData: []
    }
  },
  mounted() {
    this.getList()
  },
  methods: {
    getList() {
      axios.get('/api/goods').then(res => {
        this.tableData = res.data
      })
    },
    handleEdit(row) {
      console.log(row)
    },
    handleDelete(row) {
      if (confirm('确定删除这个商品吗？')) {
        axios.delete('/api/goods/' + row.id).then(() => {
          this.getList()
        })
      }
    }
  }
}
</script>

<style>
</style>
