import axios from 'axios'

// Configure axios defaults
const API_BASE = process.env.VUE_APP_API_BASE || 'http://localhost:8000/api'

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const projectService = {
  // Get all projects
  async getProjects() {
    const response = await api.get('/projects')
    return response.data
  },

  // Create new project
  async createProject(project) {
    const response = await api.post('/projects', project)
    return response.data
  },

  // Update project
  async updateProject(id, project) {
    const response = await api.put(`/projects/${id}`, project)
    return response.data
  },

  // Delete project
  async deleteProject(id) {
    const response = await api.delete(`/projects/${id}`)
    return response.data
  },

  // Get project by ID
  async getProject(id) {
    const response = await api.get(`/projects/${id}`)
    return response.data
  },

  // Predict duration
  async predictDuration(features) {
    const response = await api.post('/predict-duration', features)
    return response.data
  },

  // Predict risks
  async predictRisk(features) {
    const response = await api.post('/predict-risk', features)
    return response.data
  },

  // Optimize resources
  async optimizeResources(constraints) {
    const response = await api.post('/optimize-resources', constraints)
    return response.data
  },

  // Upload dataset
  async uploadDataset(file) {
    const formData = new FormData()
    formData.append('dataset', file)
    
    const response = await api.post('/upload-dataset', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  },

  // Train model
  async trainModel(datasetId, modelType, target) {
    const response = await api.post('/train', {
      dataset_id: datasetId,
      model_type: modelType,
      target: target
    })
    return response.data
  },

  // Train risk model
  async trainRiskModel(datasetId, modelType, target) {
    const response = await api.post('/train_risk', {
      dataset_id: datasetId,
      model_type: modelType,
      target: target
    })
    return response.data
  }
}

export default api