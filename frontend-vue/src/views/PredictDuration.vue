<template>
  <div class="predict-duration">
    <div class="card">
      <div class="card-header">
        <h2 class="card-title">Project Duration Prediction</h2>
        <p>Enter project parameters to predict construction duration with seasonal considerations</p>
      </div>

      <form @submit.prevent="handlePredict" class="prediction-form">
        <div class="form-section">
          <h4>Project Details</h4>
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">Project Name</label>
              <input 
                v-model="formData.project_name"
                type="text" 
                class="form-input"
                placeholder="Enter project name"
              >
            </div>

            <div class="form-group">
              <label class="form-label">Location</label>
              <input 
                v-model="formData.location"
                type="text" 
                class="form-input"
                placeholder="e.g., Valletta, Malta"
              >
            </div>

            <div class="form-group">
              <label class="form-label">Construction Season *</label>
              <select v-model="formData.construction_season" class="form-select" required>
                <option value="">Select season</option>
                <option value="spring">Spring (March - May)</option>
                <option value="summer">Summer (June - August)</option>
                <option value="autumn">Autumn (September - November)</option>
                <option value="winter">Winter (December - February)</option>
              </select>
            </div>
          </div>
        </div>

        <div class="form-section">
          <h4>Resource Specifications</h4>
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
              <label class="form-label">Skilled Workers (%) *</label>
              <input 
                v-model.number="formData.skilled_workers_pct"
                type="number" 
                class="form-input"
                required
                min="0"
                max="100"
                step="5"
                placeholder="0-100"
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
              <label class="form-label">Project Area (m²) *</label>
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
              <label class="form-label">Task Complexity *</label>
              <select v-model.number="formData.task_complexity" class="form-select" required>
                <option value="">Select complexity</option>
                <option value="1">1 - Very Simple (Basic construction)</option>
                <option value="2">2 - Simple (Standard residential)</option>
                <option value="3">3 - Moderate (Commercial building)</option>
                <option value="4">4 - Complex (Heritage/Custom design)</option>
                <option value="5">5 - Very Complex (Specialized structures)</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Weather Risk Factor</label>
              <select v-model.number="formData.weather_risk_score" class="form-select">
                <option value="0.1">Low (Indoor/Sheltered work)</option>
                <option value="0.3">Moderate (Mixed indoor/outdoor)</option>
                <option value="0.5">High (Mostly outdoor work)</option>
                <option value="0.8">Very High (Exposed site/weather dependent)</option>
              </select>
            </div>
          </div>
        </div>

        <div class="form-section">
          <h4>Malta Building Standards</h4>
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">Malta Standard 260 Requirements</label>
              <select v-model="formData.malta_standard_260" class="form-select">
                <option value="standard">Standard compliance required</option>
                <option value="enhanced">Enhanced compliance (longer duration)</option>
                <option value="heritage">Heritage/Special requirements</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">SSL/FFL Requirements</label>
              <select v-model="formData.finishing_requirements" class="form-select">
                <option value="basic">Basic finishing</option>
                <option value="ssl">SSL compliance required</option>
                <option value="ffl">FFL requirements</option>
                <option value="both">Both SSL and FFL</option>
              </select>
            </div>
          </div>
        </div>

        <div class="form-actions">
          <button type="submit" class="btn btn-primary" :disabled="!isFormValid || predicting">
            <Loader v-if="predicting" :size="18" class="spinner" />
            <Calculator v-else :size="18" />
            {{ predicting ? 'Calculating...' : 'Predict Duration' }}
          </button>
          <button type="button" class="btn btn-secondary" @click="resetForm">
            <RotateCcw :size="18" />
            Reset Form
          </button>
        </div>
      </form>
    </div>

    <!-- Prediction Results -->
    <div v-if="prediction" class="card prediction-results">
      <div class="card-header">
        <h3 class="card-title">Prediction Results</h3>
      </div>

      <div class="results-grid">
        <div class="result-card primary">
          <div class="result-icon">
            <Clock :size="24" />
          </div>
          <div class="result-content">
            <div class="result-value">{{ prediction.predicted_duration }} days</div>
            <div class="result-label">Predicted Duration</div>
            <div class="result-range">
              Range: {{ prediction.confidence_interval?.lower || prediction.predicted_duration - 10 }} - 
              {{ prediction.confidence_interval?.upper || prediction.predicted_duration + 15 }} days
            </div>
          </div>
        </div>

        <div class="result-card">
          <div class="result-icon">
            <TrendingUp :size="24" />
          </div>
          <div class="result-content">
            <div class="result-value">{{ Math.round(prediction.confidence * 100) }}%</div>
            <div class="result-label">Model Confidence</div>
            <div class="result-range">
              {{ getConfidenceText(prediction.confidence) }}
            </div>
          </div>
        </div>

        <div class="result-card">
          <div class="result-icon">
            <Calendar :size="24" />
          </div>
          <div class="result-content">
            <div class="result-value">{{ getSeasonalImpact() }}</div>
            <div class="result-label">Seasonal Impact</div>
            <div class="result-range">
              {{ getSeasonalDescription() }}
            </div>
          </div>
        </div>

        <div class="result-card">
          <div class="result-icon">
            <Shield :size="24" />
          </div>
          <div class="result-content">
            <div class="result-value">{{ getMaltaCompliance() }}</div>
            <div class="result-label">Malta Standard Impact</div>
            <div class="result-range">
              Additional compliance time
            </div>
          </div>
        </div>
      </div>

      <!-- Feature Importance -->
      <div v-if="prediction.feature_importances" class="feature-importance">
        <h4>Key Factors Affecting Duration</h4>
        <div class="importance-chart">
          <div 
            v-for="(importance, feature) in prediction.feature_importances" 
            :key="feature"
            class="importance-bar"
          >
            <div class="importance-label">{{ formatFeatureName(feature) }}</div>
            <div class="importance-track">
              <div 
                class="importance-fill" 
                :style="{ width: (importance * 100) + '%' }"
              ></div>
            </div>
            <div class="importance-value">{{ Math.round(importance * 100) }}%</div>
          </div>
        </div>
      </div>

      <!-- Seasonal Recommendations -->
      <div class="seasonal-recommendations">
        <h4>Seasonal Recommendations for {{ formData.construction_season }}</h4>
        <ul class="recommendations-list">
          <li v-for="rec in getSeasonalRecommendations()" :key="rec">{{ rec }}</li>
        </ul>
      </div>
    </div>

    <!-- Error Display -->
    <div v-if="error" class="card error-card">
      <div class="error-content">
        <AlertTriangle :size="24" />
        <div>
          <h4>Prediction Error</h4>
          <p>{{ error }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue'
import { 
  Calculator, RotateCcw, Clock, TrendingUp, Calendar, Shield, 
  Loader, AlertTriangle 
} from 'lucide-vue-next'
import { projectService } from '@/services/api'

export default {
  name: 'PredictDuration',
  components: {
    Calculator, RotateCcw, Clock, TrendingUp, Calendar, Shield,
    Loader, AlertTriangle
  },
  setup() {
    const formData = ref({
      project_name: '',
      location: '',
      construction_season: '',
      workers_total: 20,
      skilled_workers_pct: 60,
      materials_quantity: 1000,
      area_sqm: 2000,
      task_complexity: 3,
      weather_risk_score: 0.3,
      malta_standard_260: 'standard',
      finishing_requirements: 'basic'
    })

    const prediction = ref(null)
    const predicting = ref(false)
    const error = ref(null)

    const isFormValid = computed(() => {
      return formData.value.construction_season !== '' &&
             formData.value.workers_total > 0 &&
             formData.value.skilled_workers_pct >= 0 &&
             formData.value.skilled_workers_pct <= 100 &&
             formData.value.materials_quantity >= 0 &&
             formData.value.area_sqm > 0 &&
             formData.value.task_complexity > 0
    })

    const handlePredict = async () => {
      if (!isFormValid.value) return

      predicting.value = true
      error.value = null

      try {
        // Convert percentage to decimal for API
        const features = {
          ...formData.value,
          skilled_workers_pct: formData.value.skilled_workers_pct / 100
        }

        // Mock prediction for now
        const mockPrediction = {
          predicted_duration: Math.round(
            120 + 
            (formData.value.area_sqm / 10) + 
            (formData.value.task_complexity * 20) +
            getSeasonalModifier() +
            getMaltaStandardModifier()
          ),
          confidence: 0.85,
          confidence_interval: {
            lower: null,
            upper: null
          },
          feature_importances: {
            area_sqm: 0.35,
            task_complexity: 0.25,
            workers_total: 0.15,
            seasonal_factor: 0.12,
            materials_quantity: 0.08,
            malta_compliance: 0.05
          }
        }

        // Calculate confidence interval
        mockPrediction.confidence_interval.lower = Math.round(mockPrediction.predicted_duration * 0.9)
        mockPrediction.confidence_interval.upper = Math.round(mockPrediction.predicted_duration * 1.15)

        prediction.value = mockPrediction

        // Uncomment when API is ready
        // prediction.value = await projectService.predictDuration(features)
      } catch (err) {
        error.value = err.message || 'Failed to get prediction. Please try again.'
        console.error('Prediction error:', err)
      } finally {
        predicting.value = false
      }
    }

    const getSeasonalModifier = () => {
      const modifiers = {
        spring: -10,
        summer: 15,
        autumn: -5,
        winter: 25
      }
      return modifiers[formData.value.construction_season] || 0
    }

    const getMaltaStandardModifier = () => {
      const modifiers = {
        standard: 5,
        enhanced: 15,
        heritage: 30
      }
      const finishingModifiers = {
        basic: 0,
        ssl: 7,
        ffl: 10,
        both: 15
      }
      
      return (modifiers[formData.value.malta_standard_260] || 0) + 
             (finishingModifiers[formData.value.finishing_requirements] || 0)
    }

    const resetForm = () => {
      formData.value = {
        project_name: '',
        location: '',
        construction_season: '',
        workers_total: 20,
        skilled_workers_pct: 60,
        materials_quantity: 1000,
        area_sqm: 2000,
        task_complexity: 3,
        weather_risk_score: 0.3,
        malta_standard_260: 'standard',
        finishing_requirements: 'basic'
      }
      prediction.value = null
      error.value = null
    }

    const getConfidenceText = (confidence) => {
      if (confidence >= 0.9) return 'Very High Confidence'
      if (confidence >= 0.8) return 'High Confidence'
      if (confidence >= 0.7) return 'Good Confidence'
      if (confidence >= 0.6) return 'Moderate Confidence'
      return 'Low Confidence'
    }

    const getSeasonalImpact = () => {
      const modifier = getSeasonalModifier()
      if (modifier > 0) return `+${modifier} days`
      if (modifier < 0) return `${modifier} days`
      return 'Neutral'
    }

    const getSeasonalDescription = () => {
      const descriptions = {
        spring: 'Optimal building conditions',
        summer: 'Heat delays expected',
        autumn: 'Good building weather',
        winter: 'Weather delays likely'
      }
      return descriptions[formData.value.construction_season] || 'Weather impact varies'
    }

    const getMaltaCompliance = () => {
      const modifier = getMaltaStandardModifier()
      return `+${modifier} days`
    }

    const formatFeatureName = (feature) => {
      const names = {
        area_sqm: 'Project Area',
        task_complexity: 'Task Complexity',
        workers_total: 'Number of Workers',
        seasonal_factor: 'Seasonal Conditions',
        materials_quantity: 'Materials Quantity',
        malta_compliance: 'Malta Standards'
      }
      return names[feature] || feature.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
    }

    const getSeasonalRecommendations = () => {
      const recommendations = {
        spring: [
          'Ideal conditions for most construction activities',
          'Plan major concrete pours during stable weather',
          'Monitor April rainfall patterns',
          'Schedule exterior work first'
        ],
        summer: [
          'Start work early in the day (6 AM - 2 PM)',
          'Provide adequate hydration and cooling for workers',
          'Avoid concrete pours during peak heat (12 PM - 4 PM)',
          'Consider temporary shading for outdoor work',
          'Plan indoor work during hottest periods'
        ],
        autumn: [
          'Excellent working conditions expected',
          'Complete exterior work before winter',
          'Take advantage of mild temperatures',
          'Stock materials before winter season'
        ],
        winter: [
          'Expect frequent weather delays',
          'Focus on interior work during bad weather',
          'Ensure proper site drainage',
          'Plan for extended timeline due to weather',
          'Consider heated enclosures for critical work'
        ]
      }
      return recommendations[formData.value.construction_season] || []
    }

    return {
      formData,
      prediction,
      predicting,
      error,
      isFormValid,
      handlePredict,
      resetForm,
      getConfidenceText,
      getSeasonalImpact,
      getSeasonalDescription,
      getMaltaCompliance,
      formatFeatureName,
      getSeasonalRecommendations
    }
  }
}
</script>

<style scoped>
.predict-duration {
  padding: 1rem 0;
}

.prediction-form {
  padding: 1.5rem 0;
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

.form-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-start;
  margin-top: 2rem;
}

.form-actions .btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 150px;
  justify-content: center;
}

.spinner {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.prediction-results {
  margin-top: 2rem;
  border-left: 4px solid #28a745;
}

.results-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
}

.result-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem;
  background: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #e9ecef;
}

.result-card.primary {
  background: linear-gradient(135deg, #2c5aa0, #1a4480);
  color: white;
  border: none;
}

.result-icon {
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
}

.result-card:not(.primary) .result-icon {
  background: #2c5aa0;
  color: white;
}

.result-content {
  flex: 1;
}

.result-value {
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 0.25rem;
}

.result-label {
  font-weight: 500;
  margin-bottom: 0.25rem;
}

.result-range {
  font-size: 0.875rem;
  opacity: 0.8;
}

.feature-importance {
  margin-bottom: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid #e9ecef;
}

.feature-importance h4 {
  margin: 0 0 1rem 0;
  color: #555;
}

.importance-chart {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.importance-bar {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.importance-label {
  min-width: 150px;
  font-weight: 500;
  color: #555;
}

.importance-track {
  flex: 1;
  height: 8px;
  background: #e9ecef;
  border-radius: 4px;
  overflow: hidden;
}

.importance-fill {
  height: 100%;
  background: linear-gradient(90deg, #2c5aa0, #4a90e2);
  border-radius: 4px;
  transition: width 0.3s ease;
}

.importance-value {
  min-width: 40px;
  text-align: right;
  font-weight: 500;
  color: #2c5aa0;
}

.seasonal-recommendations {
  padding-top: 1.5rem;
  border-top: 1px solid #e9ecef;
}

.seasonal-recommendations h4 {
  margin: 0 0 1rem 0;
  color: #555;
}

.recommendations-list {
  margin: 0;
  padding-left: 1.25rem;
}

.recommendations-list li {
  margin-bottom: 0.5rem;
  color: #666;
}

.error-card {
  margin-top: 2rem;
  border-left: 4px solid #dc3545;
}

.error-content {
  display: flex;
  align-items: center;
  gap: 1rem;
  color: #dc3545;
}

.error-content h4 {
  margin: 0 0 0.5rem 0;
}

.error-content p {
  margin: 0;
  color: #666;
}

@media (max-width: 768px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
  
  .results-grid {
    grid-template-columns: 1fr;
  }
  
  .form-actions {
    flex-direction: column;
  }
  
  .importance-bar {
    flex-direction: column;
    align-items: stretch;
    gap: 0.5rem;
  }
  
  .importance-label {
    min-width: auto;
  }
  
  .importance-value {
    text-align: left;
  }
}
</style>