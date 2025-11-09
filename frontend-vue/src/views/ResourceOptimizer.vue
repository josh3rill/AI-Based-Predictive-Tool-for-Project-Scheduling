<template>
  <div class="resource-optimizer">
    <div class="card">
      <div class="card-header">
        <h2 class="card-title">Resource Optimization</h2>
        <p>Optimize labor and material allocation using genetic algorithm with seasonal constraints</p>
      </div>

      <form @submit.prevent="optimizeResources" class="optimization-form">
        <div class="form-section">
          <h4>Project Constraints</h4>
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">Maximum Workers *</label>
              <input v-model.number="formData.max_workers" type="number" class="form-input" required min="1">
            </div>

            <div class="form-group">
              <label class="form-label">Budget Limit (€) *</label>
              <input v-model.number="formData.budget_limit" type="number" class="form-input" required min="1000">
            </div>

            <div class="form-group">
              <label class="form-label">Target Duration (days) *</label>
              <input v-model.number="formData.target_duration" type="number" class="form-input" required min="30">
            </div>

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
          </div>
        </div>

        <div class="form-section">
          <h4>Project Specifications</h4>
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">Project Area (m²) *</label>
              <input v-model.number="formData.area_sqm" type="number" class="form-input" required min="100">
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
              <label class="form-label">Required Materials (units) *</label>
              <input v-model.number="formData.materials_required" type="number" class="form-input" required min="1">
            </div>

            <div class="form-group">
              <label class="form-label">Optimization Priority</label>
              <select v-model="formData.optimization_priority" class="form-select">
                <option value="time">Minimize Duration</option>
                <option value="cost">Minimize Cost</option>
                <option value="quality">Maximize Quality</option>
                <option value="balanced">Balanced Approach</option>
              </select>
            </div>
          </div>
        </div>

        <div class="form-actions">
          <button type="submit" class="btn btn-primary" :disabled="!isFormValid || optimizing">
            <Loader v-if="optimizing" :size="18" class="spinner" />
            <Zap v-else :size="18" />
            {{ optimizing ? 'Optimizing...' : 'Optimize Resources' }}
          </button>
          <button type="button" class="btn btn-secondary" @click="resetForm">
            <RotateCcw :size="18" />
            Reset Form
          </button>
        </div>
      </form>
    </div>

    <!-- Optimization Results -->
    <div v-if="optimizationResults" class="card optimization-results">
      <div class="card-header">
        <h3 class="card-title">Optimization Results</h3>
      </div>

      <!-- Summary Cards -->
      <div class="results-summary">
        <div class="summary-card">
          <div class="summary-icon">
            <Clock :size="24" />
          </div>
          <div class="summary-content">
            <div class="summary-value">{{ optimizationResults.optimized_duration }} days</div>
            <div class="summary-label">Optimized Duration</div>
            <div class="summary-change">
              {{ getDurationChange() }}
            </div>
          </div>
        </div>

        <div class="summary-card">
          <div class="summary-icon">
            <DollarSign :size="24" />
          </div>
          <div class="summary-content">
            <div class="summary-value">€{{ optimizationResults.optimized_cost.toLocaleString() }}</div>
            <div class="summary-label">Estimated Cost</div>
            <div class="summary-change">
              Within budget limit
            </div>
          </div>
        </div>

        <div class="summary-card">
          <div class="summary-icon">
            <Users :size="24" />
          </div>
          <div class="summary-content">
            <div class="summary-value">{{ optimizationResults.worker_allocation.total }}</div>
            <div class="summary-label">Total Workers</div>
            <div class="summary-change">
              {{ optimizationResults.worker_allocation.skilled }}% skilled
            </div>
          </div>
        </div>

        <div class="summary-card">
          <div class="summary-icon">
            <TrendingUp :size="24" />
          </div>
          <div class="summary-content">
            <div class="summary-value">{{ Math.round(optimizationResults.fitness_score * 100) }}%</div>
            <div class="summary-label">Optimization Score</div>
            <div class="summary-change">
              {{ getOptimizationQuality() }}
            </div>
          </div>
        </div>
      </div>

      <!-- Resource Schedule -->
      <div class="resource-schedule">
        <h4>Optimized Resource Schedule</h4>
        
        <!-- Worker Allocation Chart -->
        <div class="schedule-section">
          <h5>Weekly Worker Allocation</h5>
          <div class="chart-container">
            <Bar :data="workerChartData" :options="chartOptions" />
          </div>
        </div>

        <!-- Material Delivery Schedule -->
        <div class="schedule-section">
          <h5>Material Delivery Schedule</h5>
          <div class="material-timeline">
            <div 
              v-for="delivery in optimizationResults.material_schedule" 
              :key="delivery.week"
              class="delivery-item"
            >
              <div class="delivery-week">Week {{ delivery.week }}</div>
              <div class="delivery-details">
                <div class="delivery-quantity">{{ delivery.quantity }} units</div>
                <div class="delivery-type">{{ delivery.material_type }}</div>
              </div>
              <div class="delivery-cost">€{{ delivery.cost.toLocaleString() }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Seasonal Optimizations -->
      <div class="seasonal-optimizations">
        <h4>Seasonal Optimization Recommendations</h4>
        <div class="optimization-cards">
          <div v-for="rec in optimizationResults.seasonal_recommendations" :key="rec.category" class="optimization-card">
            <div class="opt-card-header">
              <component :is="rec.icon" :size="20" />
              <h5>{{ rec.title }}</h5>
            </div>
            <ul class="opt-card-actions">
              <li v-for="action in rec.actions" :key="action">{{ action }}</li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Malta Standards Optimization -->
      <div class="malta-optimizations">
        <h4>Malta Standard 260 Compliance Optimization</h4>
        <div class="malta-opt-grid">
          <div class="malta-opt-item">
            <div class="malta-opt-header">
              <Shield :size="20" />
              <span>SSL Compliance Timeline</span>
            </div>
            <p>SSL certification process integrated into weeks 2-3 of the schedule to minimize delays.</p>
          </div>
          
          <div class="malta-opt-item">
            <div class="malta-opt-header">
              <FileCheck :size="20" />
              <span>FFL Requirements</span>
            </div>
            <p>Finishing Floor Level requirements scheduled during weeks {{ optimizationResults.optimized_duration - 3 }}-{{ optimizationResults.optimized_duration - 1 }}.</p>
          </div>

          <div class="malta-opt-item">
            <div class="malta-opt-header">
              <Building :size="20" />
              <span>Standard 260 Inspections</span>
            </div>
            <p>Regular compliance inspections scheduled at 25%, 50%, 75%, and final stages to ensure continuous compliance.</p>
          </div>
        </div>
      </div>

      <!-- Export Options -->
      <div class="export-options">
        <h4>Export Options</h4>
        <div class="export-buttons">
          <button class="btn btn-secondary" @click="exportSchedule('pdf')">
            <FileText :size="18" />
            Export as PDF
          </button>
          <button class="btn btn-secondary" @click="exportSchedule('excel')">
            <FileSpreadsheet :size="18" />
            Export to Excel
          </button>
          <button class="btn btn-secondary" @click="exportSchedule('gantt')">
            <BarChart3 :size="18" />
            View Gantt Chart
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue'
import { 
  Zap, RotateCcw, Loader, Clock, DollarSign, Users, TrendingUp,
  Shield, FileCheck, Building, FileText, FileSpreadsheet, BarChart3,
  Sun, CloudRain, HardHat
} from 'lucide-vue-next'
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale
} from 'chart.js'
import { Bar } from 'vue-chartjs'
import { projectService } from '@/services/api'

ChartJS.register(
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale
)

export default {
  name: 'ResourceOptimizer',
  components: {
    Bar,
    Zap, RotateCcw, Loader, Clock, DollarSign, Users, TrendingUp,
    Shield, FileCheck, Building, FileText, FileSpreadsheet, BarChart3,
    Sun, CloudRain, HardHat
  },
  setup() {
    const formData = ref({
      max_workers: 30,
      budget_limit: 150000,
      target_duration: 180,
      season: '',
      area_sqm: 2000,
      task_complexity: 3,
      materials_required: 1500,
      optimization_priority: 'balanced'
    })

    const optimizationResults = ref(null)
    const optimizing = ref(false)

    const isFormValid = computed(() => {
      return formData.value.max_workers > 0 &&
             formData.value.budget_limit > 0 &&
             formData.value.target_duration > 0 &&
             formData.value.season !== '' &&
             formData.value.area_sqm > 0 &&
             formData.value.task_complexity > 0 &&
             formData.value.materials_required > 0
    })

    const optimizeResources = async () => {
      if (!isFormValid.value) return

      optimizing.value = true

      try {
        // Mock optimization results
        const mockResults = generateMockOptimization()
        optimizationResults.value = mockResults

        // Uncomment when API is ready
        // optimizationResults.value = await projectService.optimizeResources(formData.value)
      } catch (error) {
        console.error('Optimization error:', error)
      } finally {
        optimizing.value = false
      }
    }

    const generateMockOptimization = () => {
      const seasonalModifier = getSeasonalModifier()
      const complexityFactor = formData.value.task_complexity / 5
      
      const optimizedDuration = Math.round(
        formData.value.target_duration * (0.85 + complexityFactor * 0.1 + seasonalModifier)
      )
      
      const optimizedCost = Math.round(
        formData.value.budget_limit * (0.75 + complexityFactor * 0.15)
      )

      const totalWorkers = Math.min(
        formData.value.max_workers,
        Math.max(10, Math.round(formData.value.area_sqm / 80))
      )

      return {
        optimized_duration: optimizedDuration,
        optimized_cost: optimizedCost,
        fitness_score: 0.85,
        worker_allocation: {
          total: totalWorkers,
          skilled: Math.round(65 + complexityFactor * 10),
          weeks: generateWorkerSchedule(optimizedDuration, totalWorkers)
        },
        material_schedule: generateMaterialSchedule(optimizedDuration),
        seasonal_recommendations: getSeasonalOptimizations(),
        malta_compliance_schedule: generateComplianceSchedule(optimizedDuration)
      }
    }

    const getSeasonalModifier = () => {
      const modifiers = {
        spring: -0.05,
        summer: 0.1,
        autumn: -0.02,
        winter: 0.15
      }
      return modifiers[formData.value.season] || 0
    }

    const generateWorkerSchedule = (duration, totalWorkers) => {
      const weeks = Math.ceil(duration / 7)
      const schedule = []
      
      for (let week = 1; week <= weeks; week++) {
        let workerCount = totalWorkers
        
        // Ramp up in first 20% of project
        if (week <= weeks * 0.2) {
          workerCount = Math.round(totalWorkers * (0.5 + (week / (weeks * 0.2)) * 0.5))
        }
        // Ramp down in last 10% of project
        else if (week > weeks * 0.9) {
          workerCount = Math.round(totalWorkers * 0.7)
        }

        schedule.push({
          week: week,
          workers: workerCount,
          skilled: Math.round(workerCount * 0.65),
          unskilled: workerCount - Math.round(workerCount * 0.65)
        })
      }
      
      return schedule
    }

    const generateMaterialSchedule = (duration) => {
      const weeks = Math.ceil(duration / 7)
      const totalMaterials = formData.value.materials_required
      const schedule = []
      
      // Distribute materials based on typical construction phases
      const phases = [
        { name: 'Foundation Materials', percentage: 0.25, start: 0.0, end: 0.2 },
        { name: 'Structural Materials', percentage: 0.35, start: 0.15, end: 0.6 },
        { name: 'Finishing Materials', percentage: 0.3, start: 0.5, end: 0.85 },
        { name: 'Final Fixtures', percentage: 0.1, start: 0.8, end: 1.0 }
      ]

      phases.forEach((phase, index) => {
        const startWeek = Math.max(1, Math.ceil(weeks * phase.start))
        const endWeek = Math.min(weeks, Math.ceil(weeks * phase.end))
        const phaseWeeks = endWeek - startWeek + 1
        const totalPhaseQuantity = Math.round(totalMaterials * phase.percentage)
        const weeklyQuantity = Math.round(totalPhaseQuantity / phaseWeeks)

        for (let week = startWeek; week <= endWeek; week++) {
          schedule.push({
            week: week,
            material_type: phase.name,
            quantity: week === endWeek ? 
              totalPhaseQuantity - (weeklyQuantity * (phaseWeeks - 1)) : 
              weeklyQuantity,
            cost: weeklyQuantity * (50 + Math.random() * 30)
          })
        }
      })

      return schedule.sort((a, b) => a.week - b.week)
    }

    const getSeasonalOptimizations = () => {
      const optimizations = {
        spring: [
          {
            category: 'weather',
            title: 'Spring Weather Optimization',
            icon: 'Sun',
            actions: [
              'Schedule exterior work during stable weather periods',
              'Plan concrete pours for early morning',
              'Take advantage of mild temperatures',
              'Monitor April rainfall patterns'
            ]
          }
        ],
        summer: [
          {
            category: 'heat',
            title: 'Heat Management',
            icon: 'Sun',
            actions: [
              'Shift work hours to 6 AM - 2 PM schedule',
              'Increase break frequency and duration',
              'Provide cooling stations and hydration',
              'Plan indoor work during peak heat hours'
            ]
          }
        ],
        autumn: [
          {
            category: 'optimal',
            title: 'Optimal Conditions',
            icon: 'Sun',
            actions: [
              'Maximize outdoor work during mild weather',
              'Complete weather-dependent tasks first',
              'Stock materials before winter',
              'Extend working hours if beneficial'
            ]
          }
        ],
        winter: [
          {
            category: 'weather_protection',
            title: 'Weather Protection',
            icon: 'CloudRain',
            actions: [
              'Install temporary weather enclosures',
              'Focus on interior work during storms',
              'Plan for weather delays in schedule',
              'Ensure proper site drainage'
            ]
          }
        ]
      }

      return optimizations[formData.value.season] || []
    }

    const generateComplianceSchedule = (duration) => {
      const weeks = Math.ceil(duration / 7)
      
      return {
        ssl_start: Math.ceil(weeks * 0.1),
        ssl_completion: Math.ceil(weeks * 0.2),
        ffl_start: Math.ceil(weeks * 0.8),
        ffl_completion: Math.ceil(weeks * 0.95),
        inspections: [
          Math.ceil(weeks * 0.25),
          Math.ceil(weeks * 0.5),
          Math.ceil(weeks * 0.75),
          weeks
        ]
      }
    }

    const workerChartData = computed(() => {
      if (!optimizationResults.value?.worker_allocation?.weeks) return null

      const weeks = optimizationResults.value.worker_allocation.weeks
      
      return {
        labels: weeks.map(w => `Week ${w.week}`),
        datasets: [
          {
            label: 'Skilled Workers',
            data: weeks.map(w => w.skilled),
            backgroundColor: '#2c5aa0',
            borderColor: '#2c5aa0',
            borderWidth: 1
          },
          {
            label: 'Unskilled Workers',
            data: weeks.map(w => w.unskilled),
            backgroundColor: '#6c757d',
            borderColor: '#6c757d',
            borderWidth: 1
          }
        ]
      }
    })

    const chartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
        },
        title: {
          display: true,
          text: 'Weekly Worker Allocation'
        }
      },
      scales: {
        x: {
          stacked: true,
        },
        y: {
          stacked: true,
          beginAtZero: true,
          title: {
            display: true,
            text: 'Number of Workers'
          }
        },
      },
    }

    const getDurationChange = () => {
      if (!optimizationResults.value) return ''
      
      const change = formData.value.target_duration - optimizationResults.value.optimized_duration
      if (change > 0) {
        return `${change} days faster than target`
      } else if (change < 0) {
        return `${Math.abs(change)} days longer than target`
      }
      return 'Meets target duration'
    }

    const getOptimizationQuality = () => {
      const score = optimizationResults.value?.fitness_score || 0
      if (score >= 0.9) return 'Excellent optimization'
      if (score >= 0.8) return 'Good optimization'
      if (score >= 0.7) return 'Fair optimization'
      return 'Suboptimal result'
    }

    const resetForm = () => {
      formData.value = {
        max_workers: 30,
        budget_limit: 150000,
        target_duration: 180,
        season: '',
        area_sqm: 2000,
        task_complexity: 3,
        materials_required: 1500,
        optimization_priority: 'balanced'
      }
      optimizationResults.value = null
    }

    const exportSchedule = (format) => {
      // Mock export functionality
      console.log(`Exporting schedule as ${format}`)
      alert(`Export functionality for ${format} would be implemented here.`)
    }

    return {
      formData,
      optimizationResults,
      optimizing,
      isFormValid,
      workerChartData,
      chartOptions,
      optimizeResources,
      getDurationChange,
      getOptimizationQuality,
      resetForm,
      exportSchedule
    }
  }
}
</script>

<style scoped>
.resource-optimizer {
  padding: 1rem 0;
}

.optimization-form {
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

.optimization-results {
  margin-top: 2rem;
  border-left: 4px solid #28a745;
}

.results-summary {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
}

.summary-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem;
  background: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #e9ecef;
}

.summary-icon {
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #2c5aa0;
  color: white;
  border-radius: 50%;
}

.summary-content {
  flex: 1;
}

.summary-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: #2c5aa0;
  margin-bottom: 0.25rem;
}

.summary-label {
  font-weight: 500;
  color: #555;
  margin-bottom: 0.25rem;
}

.summary-change {
  font-size: 0.875rem;
  color: #666;
}

.resource-schedule {
  margin-bottom: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid #e9ecef;
}

.resource-schedule h4 {
  margin: 0 0 1.5rem 0;
  color: #555;
}

.schedule-section {
  margin-bottom: 2rem;
}

.schedule-section h5 {
  margin: 0 0 1rem 0;
  color: #666;
}

.chart-container {
  height: 300px;
  margin-bottom: 2rem;
}

.material-timeline {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.delivery-item {
  display: flex;
  align-items: center;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 6px;
  border-left: 3px solid #2c5aa0;
}

.delivery-week {
  min-width: 80px;
  font-weight: 600;
  color: #2c5aa0;
}

.delivery-details {
  flex: 1;
  margin-left: 1rem;
}

.delivery-quantity {
  font-weight: 500;
  margin-bottom: 0.25rem;
}

.delivery-type {
  font-size: 0.875rem;
  color: #666;
}

.delivery-cost {
  font-weight: 600;
  color: #28a745;
}

.seasonal-optimizations,
.malta-optimizations {
  margin-bottom: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid #e9ecef;
}

.seasonal-optimizations h4,
.malta-optimizations h4 {
  margin: 0 0 1.5rem 0;
  color: #555;
}

.optimization-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1rem;
}

.optimization-card {
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 1.5rem;
  background: white;
}

.opt-card-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.opt-card-header h5 {
  margin: 0;
  color: #2c5aa0;
}

.opt-card-actions {
  margin: 0;
  padding-left: 1.25rem;
}

.opt-card-actions li {
  margin-bottom: 0.5rem;
  color: #666;
}

.malta-opt-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
}

.malta-opt-item {
  padding: 1.5rem;
  background: #f8f9fa;
  border-radius: 8px;
  border-left: 4px solid #dc143c;
}

.malta-opt-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
  font-weight: 600;
  color: #2c5aa0;
}

.malta-opt-item p {
  margin: 0;
  color: #666;
}

.export-options {
  padding-top: 1.5rem;
  border-top: 1px solid #e9ecef;
}

.export-options h4 {
  margin: 0 0 1rem 0;
  color: #555;
}

.export-buttons {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.export-buttons .btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

@media (max-width: 768px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
  
  .results-summary,
  .optimization-cards,
  .malta-opt-grid {
    grid-template-columns: 1fr;
  }
  
  .form-actions,
  .export-buttons {
    flex-direction: column;
  }
  
  .delivery-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
  
  .delivery-details {
    margin-left: 0;
  }
}
</style>