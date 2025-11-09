<template>
  <div class="upload-train">
    <div class="card">
      <div class="card-header">
        <h2 class="card-title">Upload Dataset & Train Models</h2>
        <p>Upload construction project data and train AI models for duration prediction and risk assessment</p>
      </div>

      <!-- File Upload Section -->
      <div class="upload-section">
        <h4>Upload Dataset</h4>
        <div class="upload-area" @click="triggerFileInput" @drop="handleDrop" @dragover.prevent @dragenter.prevent>
          <input 
            ref="fileInput" 
            type="file" 
            accept=".csv"
            @change="handleFileSelect"
            style="display: none"
          >
          
          <div v-if="!selectedFile" class="upload-placeholder">
            <Upload :size="48" />
            <h5>Drop CSV file here or click to browse</h5>
            <p>Upload your construction project dataset (.csv format)</p>
          </div>

          <div v-else class="file-selected">
            <FileText :size="32" />
            <div class="file-info">
              <div class="file-name">{{ selectedFile.name }}</div>
              <div class="file-size">{{ formatFileSize(selectedFile.size) }}</div>
            </div>
            <button type="button" class="btn-remove" @click.stop="removeFile">
              <X :size="20" />
            </button>
          </div>
        </div>

        <div v-if="selectedFile" class="upload-actions">
          <button 
            class="btn btn-primary" 
            @click="uploadDataset"
            :disabled="uploading"
          >
            <Loader v-if="uploading" :size="18" class="spinner" />
            <CloudUpload v-else :size="18" />
            {{ uploading ? 'Uploading...' : 'Upload Dataset' }}
          </button>
        </div>
      </div>

      <!-- Dataset Preview -->
      <div v-if="datasetPreview" class="dataset-preview">
        <h4>Dataset Preview</h4>
        <div class="preview-stats">
          <div class="stat">
            <span class="stat-value">{{ datasetPreview.rows }}</span>
            <span class="stat-label">Rows</span>
          </div>
          <div class="stat">
            <span class="stat-value">{{ datasetPreview.columns }}</span>
            <span class="stat-label">Columns</span>
          </div>
        </div>
        
        <div class="preview-table-container">
          <table class="preview-table">
            <thead>
              <tr>
                <th v-for="column in datasetPreview.headers" :key="column">{{ column }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, index) in datasetPreview.sample_rows" :key="index">
                <td v-for="(value, col) in row" :key="col">{{ value }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Model Training Section -->
    <div v-if="uploadedDataset" class="card training-section">
      <div class="card-header">
        <h3 class="card-title">Model Training</h3>
        <p>Train AI models using your uploaded dataset</p>
      </div>

      <div class="training-grid">
        <!-- Duration Prediction Model -->
        <div class="training-card">
          <div class="training-header">
            <Clock :size="24" />
            <h4>Duration Prediction Model</h4>
          </div>
          
          <form @submit.prevent="trainDurationModel" class="training-form">
            <div class="form-group">
              <label class="form-label">Model Type</label>
              <select v-model="durationModelConfig.model_type" class="form-select">
                <option value="rf">Random Forest</option>
                <option value="xgb">XGBoost</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Target Column</label>
              <select v-model="durationModelConfig.target_column" class="form-select">
                <option value="duration_days">Duration (days)</option>
                <option value="actual_duration">Actual Duration</option>
              </select>
            </div>

            <button 
              type="submit" 
              class="btn btn-primary"
              :disabled="trainingDuration"
            >
              <Loader v-if="trainingDuration" :size="18" class="spinner" />
              <Brain v-else :size="18" />
              {{ trainingDuration ? 'Training...' : 'Train Duration Model' }}
            </button>
          </form>

          <div v-if="durationModelResults" class="training-results">
            <h5>Training Results</h5>
            <div class="results-metrics">
              <div class="metric">
                <span class="metric-label">RMSE:</span>
                <span class="metric-value">{{ durationModelResults.rmse?.toFixed(2) }}</span>
              </div>
              <div class="metric">
                <span class="metric-label">R²:</span>
                <span class="metric-value">{{ durationModelResults.r2?.toFixed(3) }}</span>
              </div>
              <div class="metric">
                <span class="metric-label">MAE:</span>
                <span class="metric-value">{{ durationModelResults.mae?.toFixed(2) }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Risk Assessment Model -->
        <div class="training-card">
          <div class="training-header">
            <AlertTriangle :size="24" />
            <h4>Risk Assessment Model</h4>
          </div>
          
          <form @submit.prevent="trainRiskModel" class="training-form">
            <div class="form-group">
              <label class="form-label">Model Type</label>
              <select v-model="riskModelConfig.model_type" class="form-select">
                <option value="rf">Random Forest</option>
                <option value="xgb">XGBoost</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Risk Type</label>
              <select v-model="riskModelConfig.risk_type" class="form-select">
                <option value="delay">Schedule Delay</option>
                <option value="quality">Quality Issues</option>
                <option value="cost">Cost Overrun</option>
                <option value="safety">Safety Risk</option>
              </select>
            </div>

            <button 
              type="submit" 
              class="btn btn-primary"
              :disabled="trainingRisk"
            >
              <Loader v-if="trainingRisk" :size="18" class="spinner" />
              <Brain v-else :size="18" />
              {{ trainingRisk ? 'Training...' : 'Train Risk Model' }}
            </button>
          </form>

          <div v-if="riskModelResults" class="training-results">
            <h5>Training Results</h5>
            <div class="results-metrics">
              <div class="metric">
                <span class="metric-label">Accuracy:</span>
                <span class="metric-value">{{ riskModelResults.accuracy?.toFixed(3) }}</span>
              </div>
              <div class="metric">
                <span class="metric-label">Precision:</span>
                <span class="metric-value">{{ riskModelResults.precision?.toFixed(3) }}</span>
              </div>
              <div class="metric">
                <span class="metric-label">Recall:</span>
                <span class="metric-value">{{ riskModelResults.recall?.toFixed(3) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Sample Data Section -->
    <div class="card sample-data-section">
      <div class="card-header">
        <h3 class="card-title">Sample Data & Requirements</h3>
        <p>Download sample datasets or view required data format</p>
      </div>

      <div class="sample-grid">
        <div class="sample-card">
          <div class="sample-header">
            <FileText :size="24" />
            <h4>Duration Prediction Dataset</h4>
          </div>
          <p>Sample dataset for training duration prediction models with Malta construction projects.</p>
          <div class="sample-features">
            <span class="feature-tag">500 records</span>
            <span class="feature-tag">12 columns</span>
            <span class="feature-tag">Malta projects</span>
          </div>
          <button class="btn btn-secondary" @click="downloadSample('duration')">
            <Download :size="18" />
            Download Sample
          </button>
        </div>

        <div class="sample-card">
          <div class="sample-header">
            <Shield :size="24" />
            <h4>Risk Assessment Dataset</h4>
          </div>
          <p>Sample dataset for training risk assessment models with labeled safety and quality issues.</p>
          <div class="sample-features">
            <span class="feature-tag">300 records</span>
            <span class="feature-tag">15 columns</span>
            <span class="feature-tag">Risk labels</span>
          </div>
          <button class="btn btn-secondary" @click="downloadSample('risk')">
            <Download :size="18" />
            Download Sample
          </button>
        </div>

        <div class="sample-card">
          <div class="sample-header">
            <FileCheck :size="24" />
            <h4>Data Format Guide</h4>
          </div>
          <p>Required column names and data formats for successful model training.</p>
          <div class="format-requirements">
            <h5>Required Columns:</h5>
            <ul>
              <li><code>workers_total</code> - Number of workers</li>
              <li><code>skilled_workers_pct</code> - Skilled worker percentage (0-1)</li>
              <li><code>materials_quantity</code> - Material quantities</li>
              <li><code>area_sqm</code> - Project area in m²</li>
              <li><code>task_complexity</code> - Complexity score (1-5)</li>
              <li><code>duration_days</code> - Target duration</li>
            </ul>
          </div>
        </div>
      </div>
    </div>

    <!-- Malta Standards Integration -->
    <div class="card malta-integration">
      <div class="card-header">
        <h3 class="card-title">Malta Building Standards Integration</h3>
        <p>Include Malta Standard 260 compliance factors in your datasets</p>
      </div>

      <div class="malta-requirements">
        <div class="requirement-item">
          <Building :size="20" />
          <div class="requirement-content">
            <h5>Malta Standard 260 Compliance</h5>
            <p>Include columns for Malta building standard compliance status and associated timeline impacts.</p>
            <code>malta_standard_260: compliant|pending|non-compliant</code>
          </div>
        </div>

        <div class="requirement-item">
          <Lock :size="20" />
          <div class="requirement-content">
            <h5>SSL Certificate Requirements</h5>
            <p>Site Safety License compliance tracking for construction projects.</p>
            <code>ssl_compliance: compliant|pending|non-compliant</code>
          </div>
        </div>

        <div class="requirement-item">
          <FileCheck :size="20" />
          <div class="requirement-content">
            <h5>FFL (Finishing Floor Level) Standards</h5>
            <p>Finishing floor level compliance for building completion requirements.</p>
            <code>ffl_compliance: compliant|pending|non-compliant</code>
          </div>
        </div>

        <div class="requirement-item">
          <CloudRain :size="20" />
          <div class="requirement-content">
            <h5>Seasonal Considerations</h5>
            <p>Include seasonal weather data for accurate Malta construction timeline predictions.</p>
            <code>construction_season: spring|summer|autumn|winter</code>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue'
import { 
  Upload, FileText, X, CloudUpload, Loader, Clock, AlertTriangle,
  Brain, Download, Shield, FileCheck, Building, Lock, CloudRain
} from 'lucide-vue-next'
import { projectService } from '@/services/api'

export default {
  name: 'UploadTrain',
  components: {
    Upload, FileText, X, CloudUpload, Loader, Clock, AlertTriangle,
    Brain, Download, Shield, FileCheck, Building, Lock, CloudRain
  },
  setup() {
    const selectedFile = ref(null)
    const fileInput = ref(null)
    const uploading = ref(false)
    const uploadedDataset = ref(null)
    const datasetPreview = ref(null)

    // Training states
    const trainingDuration = ref(false)
    const trainingRisk = ref(false)
    const durationModelResults = ref(null)
    const riskModelResults = ref(null)

    // Model configurations
    const durationModelConfig = ref({
      model_type: 'rf',
      target_column: 'duration_days'
    })

    const riskModelConfig = ref({
      model_type: 'rf',
      risk_type: 'delay'
    })

    const triggerFileInput = () => {
      fileInput.value?.click()
    }

    const handleFileSelect = (event) => {
      const file = event.target.files[0]
      if (file && file.name.endsWith('.csv')) {
        selectedFile.value = file
        previewDataset(file)
      } else {
        alert('Please select a CSV file.')
      }
    }

    const handleDrop = (event) => {
      event.preventDefault()
      const files = event.dataTransfer.files
      if (files.length > 0) {
        const file = files[0]
        if (file.name.endsWith('.csv')) {
          selectedFile.value = file
          previewDataset(file)
        } else {
          alert('Please drop a CSV file.')
        }
      }
    }

    const previewDataset = (file) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        const csv = e.target.result
        const lines = csv.split('\n').filter(line => line.trim())
        const headers = lines[0].split(',').map(h => h.trim())
        const sampleRows = lines.slice(1, 6).map(line => {
          const values = line.split(',')
          const row = {}
          headers.forEach((header, index) => {
            row[header] = values[index]?.trim() || ''
          })
          return row
        })

        datasetPreview.value = {
          rows: lines.length - 1,
          columns: headers.length,
          headers,
          sample_rows: sampleRows
        }
      }
      reader.readAsText(file)
    }

    const removeFile = () => {
      selectedFile.value = null
      datasetPreview.value = null
      if (fileInput.value) {
        fileInput.value.value = ''
      }
    }

    const uploadDataset = async () => {
      if (!selectedFile.value) return

      uploading.value = true

      try {
        // Mock upload for now
        await new Promise(resolve => setTimeout(resolve, 2000))
        
        uploadedDataset.value = {
          id: Date.now(),
          name: selectedFile.value.name,
          rows: datasetPreview.value?.rows || 0,
          columns: datasetPreview.value?.columns || 0,
          uploaded_at: new Date().toISOString()
        }

        // Uncomment when API is ready
        // uploadedDataset.value = await projectService.uploadDataset(selectedFile.value)
        
        alert('Dataset uploaded successfully!')
      } catch (error) {
        console.error('Upload error:', error)
        alert('Failed to upload dataset. Please try again.')
      } finally {
        uploading.value = false
      }
    }

    const trainDurationModel = async () => {
      if (!uploadedDataset.value) return

      trainingDuration.value = true

      try {
        // Mock training for now
        await new Promise(resolve => setTimeout(resolve, 3000))
        
        durationModelResults.value = {
          rmse: 15.4 + Math.random() * 10,
          r2: 0.85 + Math.random() * 0.1,
          mae: 12.2 + Math.random() * 5,
          model_id: `duration_${Date.now()}`,
          training_time: '2.3 minutes'
        }

        // Uncomment when API is ready
        // durationModelResults.value = await projectService.trainModel(
        //   uploadedDataset.value.id,
        //   durationModelConfig.value.model_type,
        //   durationModelConfig.value.target_column
        // )
        
        alert('Duration model trained successfully!')
      } catch (error) {
        console.error('Training error:', error)
        alert('Failed to train duration model. Please try again.')
      } finally {
        trainingDuration.value = false
      }
    }

    const trainRiskModel = async () => {
      if (!uploadedDataset.value) return

      trainingRisk.value = true

      try {
        // Mock training for now
        await new Promise(resolve => setTimeout(resolve, 3000))
        
        riskModelResults.value = {
          accuracy: 0.78 + Math.random() * 0.15,
          precision: 0.75 + Math.random() * 0.15,
          recall: 0.72 + Math.random() * 0.15,
          f1_score: 0.74 + Math.random() * 0.15,
          model_id: `risk_${riskModelConfig.value.risk_type}_${Date.now()}`,
          training_time: '1.8 minutes'
        }

        // Uncomment when API is ready
        // riskModelResults.value = await projectService.trainRiskModel(
        //   uploadedDataset.value.id,
        //   riskModelConfig.value.model_type,
        //   riskModelConfig.value.risk_type
        // )
        
        alert('Risk model trained successfully!')
      } catch (error) {
        console.error('Training error:', error)
        alert('Failed to train risk model. Please try again.')
      } finally {
        trainingRisk.value = false
      }
    }

    const downloadSample = (type) => {
      // Mock download functionality
      console.log(`Downloading sample ${type} dataset`)
      alert(`Sample ${type} dataset download would be implemented here.`)
    }

    const formatFileSize = (bytes) => {
      if (bytes === 0) return '0 Bytes'
      const k = 1024
      const sizes = ['Bytes', 'KB', 'MB', 'GB']
      const i = Math.floor(Math.log(bytes) / Math.log(k))
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
    }

    return {
      selectedFile,
      fileInput,
      uploading,
      uploadedDataset,
      datasetPreview,
      trainingDuration,
      trainingRisk,
      durationModelResults,
      riskModelResults,
      durationModelConfig,
      riskModelConfig,
      triggerFileInput,
      handleFileSelect,
      handleDrop,
      removeFile,
      uploadDataset,
      trainDurationModel,
      trainRiskModel,
      downloadSample,
      formatFileSize
    }
  }
}
</script>

<style scoped>
.upload-train {
  padding: 1rem 0;
}

.upload-section {
  margin-bottom: 2rem;
}

.upload-section h4 {
  margin: 0 0 1rem 0;
  color: #555;
}

.upload-area {
  border: 2px dashed #ddd;
  border-radius: 8px;
  padding: 2rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
  background: #fafafa;
}

.upload-area:hover {
  border-color: #2c5aa0;
  background: #f0f7ff;
}

.upload-placeholder {
  color: #666;
}

.upload-placeholder h5 {
  margin: 1rem 0 0.5rem 0;
  color: #333;
}

.upload-placeholder p {
  margin: 0;
  font-size: 0.9rem;
}

.file-selected {
  display: flex;
  align-items: center;
  gap: 1rem;
  background: white;
  padding: 1rem;
  border-radius: 6px;
  border: 1px solid #e9ecef;
}

.file-info {
  flex: 1;
  text-align: left;
}

.file-name {
  font-weight: 600;
  color: #333;
  margin-bottom: 0.25rem;
}

.file-size {
  font-size: 0.875rem;
  color: #666;
}

.btn-remove {
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 4px;
  padding: 0.5rem;
  cursor: pointer;
  color: #666;
  transition: all 0.2s;
}

.btn-remove:hover {
  background: #e9ecef;
  color: #dc3545;
}

.upload-actions {
  margin-top: 1rem;
  text-align: center;
}

.dataset-preview {
  margin-top: 2rem;
  padding-top: 2rem;
  border-top: 1px solid #e9ecef;
}

.dataset-preview h4 {
  margin: 0 0 1rem 0;
  color: #555;
}

.preview-stats {
  display: flex;
  gap: 2rem;
  margin-bottom: 1rem;
}

.stat {
  text-align: center;
}

.stat-value {
  display: block;
  font-size: 1.5rem;
  font-weight: 700;
  color: #2c5aa0;
  margin-bottom: 0.25rem;
}

.stat-label {
  font-size: 0.875rem;
  color: #666;
}

.preview-table-container {
  overflow-x: auto;
  border-radius: 6px;
  border: 1px solid #e9ecef;
}

.preview-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
}

.preview-table th,
.preview-table td {
  padding: 0.75rem;
  text-align: left;
  border-bottom: 1px solid #e9ecef;
}

.preview-table th {
  background: #f8f9fa;
  font-weight: 600;
  color: #555;
}

.training-section {
  margin-top: 2rem;
  border-left: 4px solid #2c5aa0;
}

.training-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 2rem;
}

.training-card {
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 1.5rem;
  background: white;
}

.training-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
  color: #2c5aa0;
}

.training-header h4 {
  margin: 0;
}

.training-form {
  margin-bottom: 1.5rem;
}

.training-form .form-group {
  margin-bottom: 1rem;
}

.training-form .btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.spinner {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.training-results {
  padding-top: 1rem;
  border-top: 1px solid #e9ecef;
}

.training-results h5 {
  margin: 0 0 1rem 0;
  color: #555;
}

.results-metrics {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.metric {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.metric-label {
  font-weight: 500;
  color: #666;
}

.metric-value {
  font-weight: 600;
  color: #2c5aa0;
}

.sample-data-section {
  margin-top: 2rem;
}

.sample-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.sample-card {
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 1.5rem;
  background: white;
}

.sample-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1rem;
  color: #2c5aa0;
}

.sample-header h4 {
  margin: 0;
}

.sample-card p {
  margin-bottom: 1rem;
  color: #666;
}

.sample-features {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
}

.feature-tag {
  background: #e3f2fd;
  color: #1565c0;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.875rem;
  font-weight: 500;
}

.sample-card .btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  justify-content: center;
}

.format-requirements {
  margin-top: 1rem;
}

.format-requirements h5 {
  margin: 0 0 0.75rem 0;
  color: #555;
}

.format-requirements ul {
  margin: 0;
  padding-left: 1.25rem;
}

.format-requirements li {
  margin-bottom: 0.5rem;
  color: #666;
}

.format-requirements code {
  background: #f8f9fa;
  padding: 0.25rem 0.5rem;
  border-radius: 3px;
  font-family: 'Courier New', monospace;
  font-size: 0.875rem;
}

.malta-integration {
  margin-top: 2rem;
  border-left: 4px solid #dc143c;
}

.malta-requirements {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.requirement-item {
  display: flex;
  gap: 1rem;
  padding: 1.5rem;
  background: #f8f9fa;
  border-radius: 8px;
  border-left: 3px solid #dc143c;
}

.requirement-content {
  flex: 1;
}

.requirement-content h5 {
  margin: 0 0 0.5rem 0;
  color: #2c5aa0;
}

.requirement-content p {
  margin: 0 0 0.5rem 0;
  color: #666;
}

.requirement-content code {
  background: #fff;
  padding: 0.5rem;
  border-radius: 4px;
  border: 1px solid #e9ecef;
  font-family: 'Courier New', monospace;
  font-size: 0.875rem;
  display: block;
}

@media (max-width: 768px) {
  .training-grid,
  .sample-grid {
    grid-template-columns: 1fr;
  }
  
  .preview-stats {
    flex-direction: column;
    gap: 1rem;
  }
  
  .requirement-item {
    flex-direction: column;
    gap: 0.75rem;
  }
  
  .sample-features {
    justify-content: center;
  }
}
</style>