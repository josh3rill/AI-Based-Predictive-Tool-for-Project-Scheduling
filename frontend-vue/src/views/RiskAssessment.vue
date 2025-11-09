<template>
  <div class="risk-assessment">
    <div class="card">
      <div class="card-header">
        <h2 class="card-title">Risk Assessment & Mitigation</h2>
        <p>Analyze project risks with seasonal safety precautions and Malta building standards</p>
      </div>

      <form @submit.prevent="assessRisk" class="assessment-form">
        <div class="form-section">
          <h4>Project Parameters</h4>
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">Construction Season *</label>
              <select v-model="formData.season" class="form-select" required>
                <option value="">Select season</option>
                <option value="spring">Spring</option>
                <option value="summer">Summer</option>
                <option value="autumn">Autumn</option>
                <option value="winter">Winter</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Workers Total *</label>
              <input v-model.number="formData.workers_total" type="number" class="form-input" required min="1">
            </div>

            <div class="form-group">
              <label class="form-label">Skilled Workers (%) *</label>
              <input v-model.number="formData.skilled_workers_pct" type="number" class="form-input" required min="0" max="100">
            </div>

            <div class="form-group">
              <label class="form-label">Project Area (m²) *</label>
              <input v-model.number="formData.area_sqm" type="number" class="form-input" required min="1">
            </div>

            <div class="form-group">
              <label class="form-label">Task Complexity *</label>
              <select v-model.number="formData.task_complexity" class="form-select" required>
                <option value="">Select complexity</option>
                <option value="1">1 - Very Simple</option>
                <option value="2">2 - Simple</option>
                <option value="3">3 - Moderate</option>
                <option value="4">4 - Complex</option>
                <option value="5">5 - Very Complex</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Historical Errors Count</label>
              <input v-model.number="formData.past_errors_count" type="number" class="form-input" min="0">
            </div>
          </div>
        </div>

        <div class="form-section">
          <h4>Safety & Compliance Factors</h4>
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">Malta Standard 260 Compliance</label>
              <select v-model="formData.malta_compliance" class="form-select">
                <option value="compliant">Fully Compliant</option>
                <option value="pending">Under Review</option>
                <option value="non-compliant">Non-Compliant</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Safety Equipment Level</label>
              <select v-model="formData.safety_equipment" class="form-select">
                <option value="basic">Basic Safety Gear</option>
                <option value="standard">Standard Equipment</option>
                <option value="advanced">Advanced Safety Systems</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Site Exposure Level</label>
              <select v-model="formData.site_exposure" class="form-select">
                <option value="sheltered">Sheltered Site</option>
                <option value="moderate">Moderate Exposure</option>
                <option value="exposed">Highly Exposed</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Previous Incidents</label>
              <select v-model="formData.previous_incidents" class="form-select">
                <option value="none">No Previous Incidents</option>
                <option value="minor">Minor Incidents Only</option>
                <option value="major">Major Safety Incidents</option>
              </select>
            </div>
          </div>
        </div>

        <div class="form-actions">
          <button type="submit" class="btn btn-primary" :disabled="!isFormValid || assessing">
            <Loader v-if="assessing" :size="18" class="spinner" />
            <AlertTriangle v-else :size="18" />
            {{ assessing ? 'Analyzing...' : 'Assess Risks' }}
          </button>
          <button type="button" class="btn btn-secondary" @click="resetForm">
            <RotateCcw :size="18" />
            Reset Form
          </button>
        </div>
      </form>
    </div>

    <!-- Risk Assessment Results -->
    <div v-if="riskResults" class="card risk-results">
      <div class="card-header">
        <h3 class="card-title">Risk Assessment Results</h3>
      </div>

      <!-- Overall Risk Score -->
      <div class="overall-risk">
        <div class="risk-meter">
          <div class="meter-background">
            <div 
              class="meter-fill" 
              :style="{ width: (riskResults.overall_risk * 100) + '%' }"
              :class="getRiskClass(riskResults.overall_risk)"
            ></div>
          </div>
          <div class="risk-score">
            <span class="score-value">{{ Math.round(riskResults.overall_risk * 100) }}%</span>
            <span class="score-label">Overall Risk Score</span>
          </div>
        </div>
      </div>

      <!-- Individual Risk Categories -->
      <div class="risk-categories">
        <div class="risk-category">
          <div class="category-header">
            <Clock :size="20" />
            <span>Schedule Delay Risk</span>
            <span :class="`risk-badge ${getRiskClass(riskResults.risks.delay)}`">
              {{ Math.round(riskResults.risks.delay * 100) }}%
            </span>
          </div>
          <div class="category-details">
            <p>{{ getRiskDescription('delay', riskResults.risks.delay) }}</p>
          </div>
        </div>

        <div class="risk-category">
          <div class="category-header">
            <Shield :size="20" />
            <span>Safety Risk</span>
            <span :class="`risk-badge ${getRiskClass(riskResults.risks.safety)}`">
              {{ Math.round(riskResults.risks.safety * 100) }}%
            </span>
          </div>
          <div class="category-details">
            <p>{{ getRiskDescription('safety', riskResults.risks.safety) }}</p>
          </div>
        </div>

        <div class="risk-category">
          <div class="category-header">
            <DollarSign :size="20" />
            <span>Cost Overrun Risk</span>
            <span :class="`risk-badge ${getRiskClass(riskResults.risks.cost)}`">
              {{ Math.round(riskResults.risks.cost * 100) }}%
            </span>
          </div>
          <div class="category-details">
            <p>{{ getRiskDescription('cost', riskResults.risks.cost) }}</p>
          </div>
        </div>

        <div class="risk-category">
          <div class="category-header">
            <CheckCircle :size="20" />
            <span>Quality Issues Risk</span>
            <span :class="`risk-badge ${getRiskClass(riskResults.risks.quality)}`">
              {{ Math.round(riskResults.risks.quality * 100) }}%
            </span>
          </div>
          <div class="category-details">
            <p>{{ getRiskDescription('quality', riskResults.risks.quality) }}</p>
          </div>
        </div>

        <div class="risk-category">
          <div class="category-header">
            <CloudRain :size="20" />
            <span>Seasonal Weather Risk</span>
            <span :class="`risk-badge ${getRiskClass(riskResults.risks.weather)}`">
              {{ Math.round(riskResults.risks.weather * 100) }}%
            </span>
          </div>
          <div class="category-details">
            <p>{{ getSeasonalRiskDescription(formData.season, riskResults.risks.weather) }}</p>
          </div>
        </div>
      </div>

      <!-- Mitigation Strategies -->
      <div class="mitigation-strategies">
        <h4>Recommended Mitigation Strategies</h4>
        <div class="strategies-grid">
          <div v-for="strategy in riskResults.mitigation_strategies" :key="strategy.category" class="strategy-card">
            <div class="strategy-header">
              <component :is="strategy.icon" :size="20" />
              <h5>{{ strategy.title }}</h5>
              <span :class="`priority ${strategy.priority}`">{{ strategy.priority.toUpperCase() }}</span>
            </div>
            <ul class="strategy-actions">
              <li v-for="action in strategy.actions" :key="action">{{ action }}</li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Malta Standards Recommendations -->
      <div class="malta-recommendations">
        <h4>Malta Building Standards (260) Safety Recommendations</h4>
        <div class="malta-safety-grid">
          <div class="safety-category">
            <h5>Structural Safety</h5>
            <ul>
              <li>Ensure compliance with Malta Standard 260 for structural elements</li>
              <li>Regular structural inspections during construction</li>
              <li>Use certified materials meeting Malta specifications</li>
            </ul>
          </div>
          <div class="safety-category">
            <h5>Fire Safety</h5>
            <ul>
              <li>Implement fire safety protocols per Malta regulations</li>
              <li>Install temporary fire safety measures during construction</li>
              <li>Ensure proper evacuation routes are maintained</li>
            </ul>
          </div>
          <div class="safety-category">
            <h5>Site Safety</h5>
            <ul>
              <li>Implement SSL (Site Safety License) requirements</li>
              <li>Maintain FFL (Finishing Floor Level) safety standards</li>
              <li>Regular safety audits and compliance checks</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue'
import { 
  AlertTriangle, RotateCcw, Loader, Clock, Shield, DollarSign, 
  CheckCircle, CloudRain, HardHat, Users, TrendingUp
} from 'lucide-vue-next'
import { projectService } from '@/services/api'

export default {
  name: 'RiskAssessment',
  components: {
    AlertTriangle, RotateCcw, Loader, Clock, Shield, DollarSign,
    CheckCircle, CloudRain, HardHat, Users, TrendingUp
  },
  setup() {
    const formData = ref({
      season: '',
      workers_total: 20,
      skilled_workers_pct: 60,
      area_sqm: 2000,
      task_complexity: 3,
      past_errors_count: 0,
      malta_compliance: 'compliant',
      safety_equipment: 'standard',
      site_exposure: 'moderate',
      previous_incidents: 'none'
    })

    const riskResults = ref(null)
    const assessing = ref(false)

    const isFormValid = computed(() => {
      return formData.value.season !== '' &&
             formData.value.workers_total > 0 &&
             formData.value.skilled_workers_pct >= 0 &&
             formData.value.area_sqm > 0 &&
             formData.value.task_complexity > 0
    })

    const assessRisk = async () => {
      if (!isFormValid.value) return

      assessing.value = true

      try {
        // Mock risk assessment
        const mockResults = generateMockRiskAssessment()
        riskResults.value = mockResults

        // Uncomment when API is ready
        // riskResults.value = await projectService.predictRisk(formData.value)
      } catch (error) {
        console.error('Risk assessment error:', error)
      } finally {
        assessing.value = false
      }
    }

    const generateMockRiskAssessment = () => {
      // Calculate base risks
      const complexityFactor = formData.value.task_complexity / 5
      const seasonalFactor = getSeasonalRiskFactor()
      const sizeFactor = Math.min(formData.value.area_sqm / 5000, 1)
      const skillFactor = (100 - formData.value.skilled_workers_pct) / 100
      const complianceFactor = getComplianceFactor()
      const safetyFactor = getSafetyFactor()

      const delayRisk = Math.min(0.1 + complexityFactor * 0.3 + seasonalFactor * 0.2 + sizeFactor * 0.2, 0.9)
      const safetyRisk = Math.min(0.05 + skillFactor * 0.25 + safetyFactor * 0.3 + complexityFactor * 0.15, 0.85)
      const costRisk = Math.min(0.1 + complexityFactor * 0.25 + delayRisk * 0.3 + complianceFactor * 0.15, 0.8)
      const qualityRisk = Math.min(0.05 + skillFactor * 0.3 + complexityFactor * 0.2 + formData.value.past_errors_count * 0.1, 0.75)
      const weatherRisk = seasonalFactor

      const overallRisk = (delayRisk + safetyRisk + costRisk + qualityRisk + weatherRisk) / 5

      return {
        overall_risk: overallRisk,
        risks: {
          delay: delayRisk,
          safety: safetyRisk,
          cost: costRisk,
          quality: qualityRisk,
          weather: weatherRisk
        },
        mitigation_strategies: generateMitigationStrategies(delayRisk, safetyRisk, costRisk, qualityRisk, weatherRisk)
      }
    }

    const getSeasonalRiskFactor = () => {
      const factors = { spring: 0.2, summer: 0.6, autumn: 0.3, winter: 0.8 }
      return factors[formData.value.season] || 0.4
    }

    const getComplianceFactor = () => {
      const factors = { compliant: 0, pending: 0.2, 'non-compliant': 0.4 }
      return factors[formData.value.malta_compliance] || 0
    }

    const getSafetyFactor = () => {
      const equipmentFactors = { basic: 0.3, standard: 0.15, advanced: 0.05 }
      const exposureFactors = { sheltered: 0.05, moderate: 0.15, exposed: 0.3 }
      const incidentFactors = { none: 0, minor: 0.1, major: 0.3 }
      
      return equipmentFactors[formData.value.safety_equipment] + 
             exposureFactors[formData.value.site_exposure] +
             incidentFactors[formData.value.previous_incidents]
    }

    const generateMitigationStrategies = (delay, safety, cost, quality, weather) => {
      const strategies = []

      if (delay > 0.5) {
        strategies.push({
          category: 'schedule',
          title: 'Schedule Management',
          icon: 'Clock',
          priority: 'high',
          actions: [
            'Add 15-20% buffer time to schedule',
            'Implement critical path monitoring',
            'Schedule weekly progress reviews',
            'Prepare contingency plans for delays'
          ]
        })
      }

      if (safety > 0.4) {
        strategies.push({
          category: 'safety',
          title: 'Safety Enhancement',
          icon: 'Shield',
          priority: 'high',
          actions: [
            'Increase safety training frequency',
            'Deploy additional safety supervisors',
            'Upgrade to advanced safety equipment',
            'Implement daily safety briefings'
          ]
        })
      }

      if (cost > 0.4) {
        strategies.push({
          category: 'cost',
          title: 'Cost Control',
          icon: 'DollarSign',
          priority: 'medium',
          actions: [
            'Implement strict budget monitoring',
            'Review material procurement strategy',
            'Consider bulk purchasing agreements',
            'Regular cost variance analysis'
          ]
        })
      }

      if (quality > 0.3) {
        strategies.push({
          category: 'quality',
          title: 'Quality Assurance',
          icon: 'CheckCircle',
          priority: 'medium',
          actions: [
            'Increase skilled worker percentage',
            'Implement quality checkpoints',
            'Regular quality audits',
            'Provide additional training'
          ]
        })
      }

      if (weather > 0.5) {
        strategies.push({
          category: 'weather',
          title: 'Weather Protection',
          icon: 'CloudRain',
          priority: 'high',
          actions: [
            'Install weather protection systems',
            'Plan indoor work during bad weather',
            'Monitor weather forecasts daily',
            'Prepare weather contingency plans'
          ]
        })
      }

      return strategies
    }

    const getRiskClass = (risk) => {
      if (risk <= 0.3) return 'low'
      if (risk <= 0.6) return 'medium'
      return 'high'
    }

    const getRiskDescription = (type, risk) => {
      const level = getRiskClass(risk)
      
      const descriptions = {
        delay: {
          low: 'Low probability of schedule delays. Project likely to finish on time.',
          medium: 'Moderate risk of delays. Monitor critical path closely.',
          high: 'High risk of significant delays. Implement mitigation strategies.'
        },
        safety: {
          low: 'Low safety risk. Standard safety protocols sufficient.',
          medium: 'Moderate safety concerns. Enhanced safety measures recommended.',
          high: 'High safety risk. Immediate safety interventions required.'
        },
        cost: {
          low: 'Cost overruns unlikely. Budget on track.',
          medium: 'Some risk of cost overruns. Monitor expenses closely.',
          high: 'High risk of budget overrun. Review cost control measures.'
        },
        quality: {
          low: 'Quality standards likely to be met.',
          medium: 'Some quality concerns. Increase quality control.',
          high: 'High risk of quality issues. Implement strict QA measures.'
        }
      }
      
      return descriptions[type]?.[level] || 'Risk assessment unavailable.'
    }

    const getSeasonalRiskDescription = (season, risk) => {
      const descriptions = {
        spring: 'Spring generally provides good construction conditions, but monitor rainfall patterns.',
        summer: 'High summer heat increases worker safety risks and may cause material issues.',
        autumn: 'Autumn offers optimal construction weather with minimal weather-related delays.',
        winter: 'Winter presents significant weather challenges including rain and wind delays.'
      }
      
      const level = getRiskClass(risk)
      const baseDesc = descriptions[season] || 'Seasonal weather patterns affect construction timeline.'
      
      if (level === 'high') {
        return baseDesc + ' High weather risk requires significant mitigation measures.'
      } else if (level === 'medium') {
        return baseDesc + ' Moderate weather monitoring recommended.'
      }
      
      return baseDesc + ' Weather conditions favorable for construction.'
    }

    const resetForm = () => {
      formData.value = {
        season: '',
        workers_total: 20,
        skilled_workers_pct: 60,
        area_sqm: 2000,
        task_complexity: 3,
        past_errors_count: 0,
        malta_compliance: 'compliant',
        safety_equipment: 'standard',
        site_exposure: 'moderate',
        previous_incidents: 'none'
      }
      riskResults.value = null
    }

    return {
      formData,
      riskResults,
      assessing,
      isFormValid,
      assessRisk,
      getRiskClass,
      getRiskDescription,
      getSeasonalRiskDescription,
      resetForm
    }
  }
}
</script>

<style scoped>
.risk-assessment {
  padding: 1rem 0;
}

.assessment-form {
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

.risk-results {
  margin-top: 2rem;
  border-left: 4px solid #ffc107;
}

.overall-risk {
  margin-bottom: 2rem;
  padding: 1.5rem;
  background: linear-gradient(135deg, #f8f9fa, #e9ecef);
  border-radius: 8px;
  text-align: center;
}

.risk-meter {
  max-width: 400px;
  margin: 0 auto;
}

.meter-background {
  width: 100%;
  height: 20px;
  background: #e9ecef;
  border-radius: 10px;
  overflow: hidden;
  margin-bottom: 1rem;
}

.meter-fill {
  height: 100%;
  border-radius: 10px;
  transition: width 0.5s ease;
}

.meter-fill.low {
  background: linear-gradient(90deg, #28a745, #20c997);
}

.meter-fill.medium {
  background: linear-gradient(90deg, #ffc107, #fd7e14);
}

.meter-fill.high {
  background: linear-gradient(90deg, #dc3545, #e74c3c);
}

.risk-score {
  text-align: center;
}

.score-value {
  display: block;
  font-size: 2.5rem;
  font-weight: 700;
  color: #2c5aa0;
  margin-bottom: 0.25rem;
}

.score-label {
  font-size: 1.1rem;
  color: #666;
  font-weight: 500;
}

.risk-categories {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 2rem;
}

.risk-category {
  border: 1px solid #e9ecef;
  border-radius: 8px;
  overflow: hidden;
}

.category-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: #f8f9fa;
  border-bottom: 1px solid #e9ecef;
}

.category-header span:nth-child(2) {
  flex: 1;
  font-weight: 600;
}

.risk-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.875rem;
  font-weight: 600;
}

.risk-badge.low {
  background: #d4edda;
  color: #155724;
}

.risk-badge.medium {
  background: #fff3cd;
  color: #856404;
}

.risk-badge.high {
  background: #f8d7da;
  color: #721c24;
}

.category-details {
  padding: 1rem;
}

.category-details p {
  margin: 0;
  color: #666;
}

.mitigation-strategies {
  margin-bottom: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid #e9ecef;
}

.mitigation-strategies h4 {
  margin: 0 0 1.5rem 0;
  color: #555;
}

.strategies-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1rem;
}

.strategy-card {
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 1.5rem;
  background: white;
}

.strategy-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.strategy-header h5 {
  flex: 1;
  margin: 0;
  font-size: 1rem;
  color: #2c5aa0;
}

.priority {
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.priority.high {
  background: #f8d7da;
  color: #721c24;
}

.priority.medium {
  background: #fff3cd;
  color: #856404;
}

.priority.low {
  background: #d4edda;
  color: #155724;
}

.strategy-actions {
  margin: 0;
  padding-left: 1.25rem;
}

.strategy-actions li {
  margin-bottom: 0.5rem;
  color: #666;
}

.malta-recommendations {
  padding-top: 1.5rem;
  border-top: 1px solid #e9ecef;
}

.malta-recommendations h4 {
  margin: 0 0 1.5rem 0;
  color: #555;
}

.malta-safety-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
}

.safety-category {
  background: #f8f9fa;
  padding: 1.5rem;
  border-radius: 8px;
  border-left: 4px solid #dc143c;
}

.safety-category h5 {
  margin: 0 0 1rem 0;
  color: #2c5aa0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.safety-category ul {
  margin: 0;
  padding-left: 1.25rem;
}

.safety-category li {
  margin-bottom: 0.5rem;
  color: #666;
}

@media (max-width: 768px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
  
  .strategies-grid,
  .malta-safety-grid {
    grid-template-columns: 1fr;
  }
  
  .form-actions {
    flex-direction: column;
  }
  
  .category-header {
    flex-wrap: wrap;
    gap: 0.5rem;
  }
}
</style>