<template>
  <div class="modal-overlay" @click="$emit('close')">
    <div class="modal-content" @click.stop>
      <div class="modal-header">
        <h3>{{ project ? 'Edit Project' : 'Create New Project' }}</h3>
        <button class="modal-close" @click="$emit('close')">
          <X :size="20" />
        </button>
      </div>

      <form @submit.prevent="handleSubmit" class="modal-body">
        <div class="form-section">
          <h4>Project Information</h4>
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">Project Name *</label>
              <input 
                v-model="formData.name"
                type="text" 
                class="form-input" 
                required
                placeholder="Enter project name"
              >
            </div>

            <div class="form-group">
              <label class="form-label">Location *</label>
              <input 
                v-model="formData.location"
                type="text" 
                class="form-input" 
                required
                placeholder="e.g., Valletta, Malta"
              >
            </div>

            <div class="form-group">
              <label class="form-label">Project Status</label>
              <select v-model="formData.status" class="form-select">
                <option value="planning">Planning</option>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
                <option value="delayed">Delayed</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Current Season</label>
              <select v-model="formData.current_season" class="form-select">
                <option value="spring">Spring</option>
                <option value="summer">Summer</option>
                <option value="autumn">Autumn</option>
                <option value="winter">Winter</option>
              </select>
            </div>
          </div>
        </div>

        <div class="form-section">
          <h4>Project Specifications</h4>
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">Total Workers *</label>
              <input 
                v-model.number="formData.workers_total"
                type="number" 
                class="form-input" 
                required
                min="1"
                placeholder="Number of workers"
              >
            </div>

            <div class="form-group">
              <label class="form-label">Skilled Workers Percentage *</label>
              <input 
                v-model.number="formData.skilled_workers_pct"
                type="number" 
                class="form-input" 
                required
                min="0"
                max="100"
                step="5"
                placeholder="Percentage (0-100)"
              >
            </div>

            <div class="form-group">
              <label class="form-label">Materials Quantity *</label>
              <input 
                v-model.number="formData.materials_quantity"
                type="number" 
                class="form-input" 
                required
                min="0"
                step="0.1"
                placeholder="Quantity in units"
              >
            </div>

            <div class="form-group">
              <label class="form-label">Area (m²) *</label>
              <input 
                v-model.number="formData.area_sqm"
                type="number" 
                class="form-input" 
                required
                min="0"
                step="0.1"
                placeholder="Area in square meters"
              >
            </div>

            <div class="form-group">
              <label class="form-label">Task Complexity (1-5)</label>
              <select v-model.number="formData.task_complexity" class="form-select">
                <option value="1">1 - Very Simple</option>
                <option value="2">2 - Simple</option>
                <option value="3">3 - Moderate</option>
                <option value="4">4 - Complex</option>
                <option value="5">5 - Very Complex</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Weather Risk Score (0-1)</label>
              <input 
                v-model.number="formData.weather_risk_score"
                type="number" 
                class="form-input"
                min="0"
                max="1"
                step="0.1"
                placeholder="0.0 (low) to 1.0 (high)"
              >
            </div>
          </div>
        </div>

        <div class="form-section">
          <h4>Malta Building Standards Compliance</h4>
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">Malta Standard 260 Compliance</label>
              <select v-model="formData.malta_standards.standard_260" class="form-select">
                <option value="compliant">Compliant</option>
                <option value="pending">Pending Review</option>
                <option value="non-compliant">Non-Compliant</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">SSL Certificate Compliance</label>
              <select v-model="formData.ssl_compliance" class="form-select">
                <option value="compliant">Compliant</option>
                <option value="pending">Pending Review</option>
                <option value="non-compliant">Non-Compliant</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">FFL Requirements Compliance</label>
              <select v-model="formData.ffl_compliance" class="form-select">
                <option value="compliant">Compliant</option>
                <option value="pending">Pending Review</option>
                <option value="non-compliant">Non-Compliant</option>
              </select>
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" @click="$emit('close')">
            Cancel
          </button>
          <button type="submit" class="btn btn-primary" :disabled="!isFormValid">
            {{ project ? 'Update Project' : 'Create Project' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
import { ref, computed, watch } from 'vue'
import { X } from 'lucide-vue-next'

export default {
  name: 'ProjectModal',
  components: {
    X
  },
  props: {
    project: {
      type: Object,
      default: null
    }
  },
  emits: ['close', 'save'],
  setup(props, { emit }) {
    const formData = ref({
      name: '',
      location: '',
      status: 'planning',
      current_season: 'spring',
      workers_total: 10,
      skilled_workers_pct: 50,
      materials_quantity: 500,
      area_sqm: 1000,
      task_complexity: 3,
      weather_risk_score: 0.3,
      malta_standards: {
        standard_260: 'pending'
      },
      ssl_compliance: 'pending',
      ffl_compliance: 'pending'
    })

    const isFormValid = computed(() => {
      return formData.value.name.trim() !== '' &&
             formData.value.location.trim() !== '' &&
             formData.value.workers_total > 0 &&
             formData.value.skilled_workers_pct >= 0 &&
             formData.value.skilled_workers_pct <= 100 &&
             formData.value.materials_quantity >= 0 &&
             formData.value.area_sqm > 0
    })

    // Initialize form with project data if editing
    watch(() => props.project, (newProject) => {
      if (newProject) {
        formData.value = {
          ...formData.value,
          ...newProject,
          skilled_workers_pct: newProject.skilled_workers_pct * 100 // Convert to percentage
        }
      }
    }, { immediate: true })

    const handleSubmit = () => {
      if (!isFormValid.value) return

      const submitData = {
        ...formData.value,
        skilled_workers_pct: formData.value.skilled_workers_pct / 100, // Convert back to decimal
        weather_risk_score: formData.value.weather_risk_score || 0.3
      }

      emit('save', submitData)
    }

    return {
      formData,
      isFormValid,
      handleSubmit
    }
  }
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
}

.modal-content {
  background: white;
  border-radius: 12px;
  width: 100%;
  max-width: 800px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e0e0e0;
}

.modal-header h3 {
  margin: 0;
  color: #2c5aa0;
  font-size: 1.5rem;
}

.modal-close {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 6px;
  color: #666;
  transition: all 0.2s;
}

.modal-close:hover {
  background: #f5f5f5;
  color: #333;
}

.modal-body {
  padding: 1.5rem;
}

.form-section {
  margin-bottom: 2rem;
}

.form-section h4 {
  margin: 0 0 1rem 0;
  color: #555;
  font-size: 1.1rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid #f0f0f0;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  padding: 1.5rem;
  border-top: 1px solid #e0e0e0;
  background: #f8f9fa;
  border-radius: 0 0 12px 12px;
}

.modal-footer .btn {
  min-width: 120px;
}

@media (max-width: 768px) {
  .modal-overlay {
    padding: 0.5rem;
  }
  
  .form-grid {
    grid-template-columns: 1fr;
  }
  
  .modal-header,
  .modal-body,
  .modal-footer {
    padding: 1rem;
  }
  
  .modal-footer {
    flex-direction: column;
  }
  
  .modal-footer .btn {
    width: 100%;
  }
}
</style>