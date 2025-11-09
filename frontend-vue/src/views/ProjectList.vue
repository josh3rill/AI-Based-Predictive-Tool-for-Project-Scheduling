<template>
  <div class="project-list">
    <div class="card-header">
      <h2 class="card-title">Current Projects</h2>
      <button class="btn btn-primary" @click="showCreateModal = true">
        <Plus :size="18" /> Add New Project
      </button>
    </div>

    <!-- Filters -->
    <div class="card">
      <div class="filters">
        <div class="form-group">
          <label class="form-label">Filter by Status</label>
          <select v-model="filters.status" class="form-select">
            <option value="">All Status</option>
            <option value="planning">Planning</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="delayed">Delayed</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">Filter by Season</label>
          <select v-model="filters.season" class="form-select">
            <option value="">All Seasons</option>
            <option value="spring">Spring</option>
            <option value="summer">Summer</option>
            <option value="autumn">Autumn</option>
            <option value="winter">Winter</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">Malta Standard Compliance</label>
          <select v-model="filters.compliance" class="form-select">
            <option value="">All Projects</option>
            <option value="compliant">Compliant</option>
            <option value="pending">Pending Review</option>
            <option value="non-compliant">Non-Compliant</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">Risk Level</label>
          <select v-model="filters.risk" class="form-select">
            <option value="">All Risk Levels</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Project Cards -->
    <div class="project-grid">
      <div v-for="project in filteredProjects" :key="project.id" class="project-card card">
        <div class="project-header">
          <h3>{{ project.name }}</h3>
          <div class="project-badges">
            <span :class="`status status-${project.status}`">{{ formatStatus(project.status) }}</span>
            <span :class="`season season-${project.current_season}`">{{ formatSeason(project.current_season) }}</span>
          </div>
        </div>

        <div class="project-details">
          <div class="detail-row">
            <CalendarDays :size="16" />
            <span>Duration: {{ project.predicted_duration }} days</span>
          </div>
          
          <div class="detail-row">
            <MapPin :size="16" />
            <span>Location: {{ project.location }}</span>
          </div>

          <div class="detail-row">
            <Users :size="16" />
            <span>Workers: {{ project.workers_total }} ({{ Math.round(project.skilled_workers_pct * 100) }}% skilled)</span>
          </div>

          <div class="detail-row">
            <Package :size="16" />
            <span>Materials: {{ project.materials_quantity }} units</span>
          </div>

          <div class="detail-row">
            <BarChart3 :size="16" />
            <span>Area: {{ project.area_sqm }} m²</span>
          </div>
        </div>

        <!-- Malta Standards Compliance -->
        <div class="compliance-section">
          <h4>Malta Building Standards</h4>
          <div class="compliance-items">
            <div class="compliance-item">
              <span class="malta-standard">Standard 260</span>
              <span :class="`compliance-badge ${project.malta_standards.standard_260}`">
                <CheckCircle v-if="project.malta_standards.standard_260 === 'compliant'" :size="14" />
                <AlertCircle v-else-if="project.malta_standards.standard_260 === 'pending'" :size="14" />
                <XCircle v-else :size="14" />
                {{ formatCompliance(project.malta_standards.standard_260) }}
              </span>
            </div>
            
            <div class="compliance-item">
              <span>SSL Certificate</span>
              <span :class="`compliance-badge ${project.ssl_compliance}`">
                <CheckCircle v-if="project.ssl_compliance === 'compliant'" :size="14" />
                <AlertCircle v-else-if="project.ssl_compliance === 'pending'" :size="14" />
                <XCircle v-else :size="14" />
                {{ formatCompliance(project.ssl_compliance) }}
              </span>
            </div>

            <div class="compliance-item">
              <span>FFL Requirements</span>
              <span :class="`compliance-badge ${project.ffl_compliance}`">
                <CheckCircle v-if="project.ffl_compliance === 'compliant'" :size="14" />
                <AlertCircle v-else-if="project.ffl_compliance === 'pending'" :size="14" />
                <XCircle v-else :size="14" />
                {{ formatCompliance(project.ffl_compliance) }}
              </span>
            </div>
          </div>
        </div>

        <!-- Risk Assessment -->
        <div class="risk-section">
          <h4>Risk Assessment</h4>
          <div class="risk-indicators">
            <div class="risk-item">
              <span>Schedule Delay:</span>
              <span :class="`risk risk-${getRiskLevel(project.risk_scores.delay)}`">
                {{ Math.round(project.risk_scores.delay * 100) }}%
              </span>
            </div>
            
            <div class="risk-item">
              <span>Quality Issues:</span>
              <span :class="`risk risk-${getRiskLevel(project.risk_scores.quality)}`">
                {{ Math.round(project.risk_scores.quality * 100) }}%
              </span>
            </div>
            
            <div class="risk-item">
              <span>Cost Overrun:</span>
              <span :class="`risk risk-${getRiskLevel(project.risk_scores.cost)}`">
                {{ Math.round(project.risk_scores.cost * 100) }}%
              </span>
            </div>

            <div class="risk-item">
              <span>Seasonal Risk:</span>
              <span :class="`risk risk-${getRiskLevel(project.seasonal_risk)}`">
                {{ Math.round(project.seasonal_risk * 100) }}%
              </span>
            </div>
          </div>
        </div>

        <!-- Seasonal Recommendations -->
        <div v-if="project.seasonal_recommendations?.length" class="recommendations-section">
          <h4>Seasonal Recommendations</h4>
          <ul class="recommendations-list">
            <li v-for="rec in project.seasonal_recommendations" :key="rec">{{ rec }}</li>
          </ul>
        </div>

        <div class="project-actions">
          <button class="btn btn-primary" @click="viewProject(project.id)">
            <Eye :size="16" /> View Details
          </button>
          <button class="btn btn-secondary" @click="editProject(project.id)">
            <Edit2 :size="16" /> Edit
          </button>
          <button class="btn btn-success" @click="predictRisk(project)">
            <TrendingUp :size="16" /> Update Predictions
          </button>
        </div>
      </div>
    </div>

    <!-- Create Project Modal -->
    <ProjectModal 
      v-if="showCreateModal"
      :project="null"
      @close="showCreateModal = false"
      @save="handleProjectSave"
    />
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { 
  Plus, CalendarDays, MapPin, Users, Package, BarChart3,
  CheckCircle, AlertCircle, XCircle, Eye, Edit2, TrendingUp
} from 'lucide-vue-next'
import { projectService } from '@/services/api'
import ProjectModal from '@/components/ProjectModal.vue'

export default {
  name: 'ProjectList',
  components: {
    ProjectModal,
    Plus, CalendarDays, MapPin, Users, Package, BarChart3,
    CheckCircle, AlertCircle, XCircle, Eye, Edit2, TrendingUp
  },
  setup() {
    const projects = ref([])
    const showCreateModal = ref(false)
    const loading = ref(true)
    
    const filters = ref({
      status: '',
      season: '',
      compliance: '',
      risk: ''
    })

    // Mock data - replace with API call
    const mockProjects = [
      {
        id: 1,
        name: 'Valletta Residential Complex',
        status: 'active',
        location: 'Valletta, Malta',
        predicted_duration: 180,
        workers_total: 25,
        skilled_workers_pct: 0.6,
        materials_quantity: 1500,
        area_sqm: 2400,
        current_season: 'spring',
        malta_standards: {
          standard_260: 'compliant'
        },
        ssl_compliance: 'compliant',
        ffl_compliance: 'pending',
        risk_scores: {
          delay: 0.25,
          quality: 0.15,
          cost: 0.20
        },
        seasonal_risk: 0.30,
        seasonal_recommendations: [
          'Spring weather is optimal for exterior work',
          'Monitor rainfall in April for foundation work',
          'Schedule concrete pours during dry periods'
        ]
      },
      {
        id: 2,
        name: 'Sliema Commercial Building',
        status: 'planning',
        location: 'Sliema, Malta',
        predicted_duration: 240,
        workers_total: 40,
        skilled_workers_pct: 0.7,
        materials_quantity: 2800,
        area_sqm: 3200,
        current_season: 'summer',
        malta_standards: {
          standard_260: 'pending'
        },
        ssl_compliance: 'compliant',
        ffl_compliance: 'compliant',
        risk_scores: {
          delay: 0.45,
          quality: 0.30,
          cost: 0.35
        },
        seasonal_risk: 0.65,
        seasonal_recommendations: [
          'Summer heat requires early morning work shifts',
          'Increase worker hydration breaks',
          'Avoid concrete pours during peak heat hours',
          'Consider temporary shading for outdoor work'
        ]
      },
      {
        id: 3,
        name: 'Mdina Heritage Restoration',
        status: 'active',
        location: 'Mdina, Malta',
        predicted_duration: 320,
        workers_total: 15,
        skilled_workers_pct: 0.9,
        materials_quantity: 800,
        area_sqm: 1200,
        current_season: 'autumn',
        malta_standards: {
          standard_260: 'compliant'
        },
        ssl_compliance: 'compliant',
        ffl_compliance: 'compliant',
        risk_scores: {
          delay: 0.20,
          quality: 0.10,
          cost: 0.15
        },
        seasonal_risk: 0.40,
        seasonal_recommendations: [
          'Autumn provides ideal working conditions',
          'Complete exterior work before winter rains',
          'Take advantage of moderate temperatures'
        ]
      },
      {
        id: 4,
        name: 'Gozo Industrial Facility',
        status: 'delayed',
        location: 'Victoria, Gozo',
        predicted_duration: 200,
        workers_total: 35,
        skilled_workers_pct: 0.5,
        materials_quantity: 3200,
        area_sqm: 4500,
        current_season: 'winter',
        malta_standards: {
          standard_260: 'non-compliant'
        },
        ssl_compliance: 'pending',
        ffl_compliance: 'non-compliant',
        risk_scores: {
          delay: 0.80,
          quality: 0.60,
          cost: 0.75
        },
        seasonal_risk: 0.85,
        seasonal_recommendations: [
          'Winter weather increases construction risks',
          'Frequent rain delays expected',
          'Focus on interior work during bad weather',
          'Ensure proper site drainage to prevent flooding'
        ]
      }
    ]

    const filteredProjects = computed(() => {
      return projects.value.filter(project => {
        if (filters.value.status && project.status !== filters.value.status) return false
        if (filters.value.season && project.current_season !== filters.value.season) return false
        if (filters.value.compliance) {
          const isCompliant = project.malta_standards.standard_260 === 'compliant' && 
                             project.ssl_compliance === 'compliant' && 
                             project.ffl_compliance === 'compliant'
          const hasPending = project.malta_standards.standard_260 === 'pending' || 
                           project.ssl_compliance === 'pending' || 
                           project.ffl_compliance === 'pending'
          
          if (filters.value.compliance === 'compliant' && !isCompliant) return false
          if (filters.value.compliance === 'pending' && !hasPending) return false
          if (filters.value.compliance === 'non-compliant' && (isCompliant || hasPending)) return false
        }
        if (filters.value.risk) {
          const maxRisk = Math.max(project.risk_scores.delay, project.risk_scores.quality, project.risk_scores.cost)
          const riskLevel = getRiskLevel(maxRisk)
          if (riskLevel !== filters.value.risk) return false
        }
        return true
      })
    })

    const formatStatus = (status) => {
      return status.charAt(0).toUpperCase() + status.slice(1)
    }

    const formatSeason = (season) => {
      return season.charAt(0).toUpperCase() + season.slice(1)
    }

    const formatCompliance = (compliance) => {
      switch(compliance) {
        case 'compliant': return 'Compliant'
        case 'pending': return 'Pending'
        case 'non-compliant': return 'Non-Compliant'
        default: return 'Unknown'
      }
    }

    const getRiskLevel = (score) => {
      if (score <= 0.3) return 'low'
      if (score <= 0.6) return 'medium'
      return 'high'
    }

    const viewProject = (projectId) => {
      // Navigate to project details
      console.log('View project:', projectId)
    }

    const editProject = (projectId) => {
      // Open edit modal
      console.log('Edit project:', projectId)
    }

    const predictRisk = async (project) => {
      try {
        // Update predictions for the project
        const features = {
          workers_total: project.workers_total,
          skilled_workers_pct: project.skilled_workers_pct,
          materials_quantity: project.materials_quantity,
          area_sqm: project.area_sqm,
          current_season: project.current_season
        }
        
        const predictions = await projectService.predictRisk(features)
        console.log('Updated predictions:', predictions)
      } catch (error) {
        console.error('Error updating predictions:', error)
      }
    }

    const handleProjectSave = async (projectData) => {
      try {
        const newProject = await projectService.createProject(projectData)
        projects.value.push(newProject)
        showCreateModal.value = false
      } catch (error) {
        console.error('Error creating project:', error)
      }
    }

    onMounted(async () => {
      try {
        // For now, use mock data
        projects.value = mockProjects
        loading.value = false
        
        // Uncomment when API is ready
        // const response = await projectService.getProjects()
        // projects.value = response.projects || []
      } catch (error) {
        console.error('Error loading projects:', error)
        projects.value = mockProjects
      } finally {
        loading.value = false
      }
    })

    return {
      projects,
      filteredProjects,
      filters,
      showCreateModal,
      loading,
      formatStatus,
      formatSeason,
      formatCompliance,
      getRiskLevel,
      viewProject,
      editProject,
      predictRisk,
      handleProjectSave
    }
  }
}
</script>

<style scoped>
.project-list {
  padding: 1rem 0;
}

.filters {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 1rem;
}

.project-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 1.5rem;
}

.project-card {
  border-left: 4px solid #2c5aa0;
}

.project-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
}

.project-header h3 {
  margin: 0;
  color: #2c5aa0;
  font-size: 1.25rem;
}

.project-badges {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  align-items: flex-end;
}

.project-details {
  margin-bottom: 1rem;
}

.detail-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
  color: #666;
}

.compliance-section,
.risk-section,
.recommendations-section {
  margin-bottom: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #eee;
}

.compliance-section h4,
.risk-section h4,
.recommendations-section h4 {
  margin: 0 0 0.75rem 0;
  font-size: 1rem;
  color: #555;
}

.compliance-items,
.risk-indicators {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.compliance-item,
.risk-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.recommendations-list {
  margin: 0;
  padding-left: 1.25rem;
}

.recommendations-list li {
  margin-bottom: 0.25rem;
  color: #666;
}

.project-actions {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.project-actions .btn {
  flex: 1;
  min-width: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.compliance-badge.compliant {
  color: #28a745;
}

.compliance-badge.pending {
  color: #ffc107;
}

.compliance-badge.non-compliant {
  color: #dc3545;
}

@media (max-width: 768px) {
  .project-grid {
    grid-template-columns: 1fr;
  }
  
  .filters {
    grid-template-columns: 1fr;
  }
  
  .project-header {
    flex-direction: column;
    gap: 1rem;
  }
  
  .project-badges {
    align-items: flex-start;
  }
  
  .project-actions .btn {
    min-width: 100px;
    font-size: 0.875rem;
  }
}
</style>