<template>
  <div class="dashboard">
    <div class="dashboard-header">
      <h2>Project Dashboard</h2>
      <div class="dashboard-stats">
        <div class="stat-card">
          <div class="stat-value">{{ stats.totalProjects }}</div>
          <div class="stat-label">Total Projects</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">{{ stats.activeProjects }}</div>
          <div class="stat-label">Active Projects</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">{{ stats.avgDuration }}</div>
          <div class="stat-label">Avg Duration (days)</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">{{ stats.complianceRate }}%</div>
          <div class="stat-label">Malta Standard Compliance</div>
        </div>
      </div>
    </div>

    <div class="dashboard-grid">
      <!-- Project Status Chart -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Project Status Distribution</h3>
        </div>
        <div class="chart-container">
          <Doughnut :data="statusChartData" :options="chartOptions" />
        </div>
      </div>

      <!-- Risk Distribution Chart -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Risk Level Distribution</h3>
        </div>
        <div class="chart-container">
          <Bar :data="riskChartData" :options="barChartOptions" />
        </div>
      </div>

      <!-- Seasonal Performance -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Seasonal Performance Trends</h3>
        </div>
        <div class="chart-container">
          <Line :data="seasonalChartData" :options="lineChartOptions" />
        </div>
      </div>

      <!-- Malta Standards Compliance -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Malta Building Standards Compliance</h3>
        </div>
        <div class="compliance-overview">
          <div class="compliance-metric">
            <div class="metric-header">
              <Shield :size="20" />
              <span>Standard 260</span>
            </div>
            <div class="metric-stats">
              <div class="metric-item">
                <span class="metric-value compliant">{{ complianceStats.standard_260.compliant }}</span>
                <span class="metric-label">Compliant</span>
              </div>
              <div class="metric-item">
                <span class="metric-value pending">{{ complianceStats.standard_260.pending }}</span>
                <span class="metric-label">Pending</span>
              </div>
              <div class="metric-item">
                <span class="metric-value non-compliant">{{ complianceStats.standard_260.nonCompliant }}</span>
                <span class="metric-label">Non-Compliant</span>
              </div>
            </div>
          </div>

          <div class="compliance-metric">
            <div class="metric-header">
              <Lock :size="20" />
              <span>SSL Certificate</span>
            </div>
            <div class="metric-stats">
              <div class="metric-item">
                <span class="metric-value compliant">{{ complianceStats.ssl.compliant }}</span>
                <span class="metric-label">Compliant</span>
              </div>
              <div class="metric-item">
                <span class="metric-value pending">{{ complianceStats.ssl.pending }}</span>
                <span class="metric-label">Pending</span>
              </div>
              <div class="metric-item">
                <span class="metric-value non-compliant">{{ complianceStats.ssl.nonCompliant }}</span>
                <span class="metric-label">Non-Compliant</span>
              </div>
            </div>
          </div>

          <div class="compliance-metric">
            <div class="metric-header">
              <FileCheck :size="20" />
              <span>FFL Requirements</span>
            </div>
            <div class="metric-stats">
              <div class="metric-item">
                <span class="metric-value compliant">{{ complianceStats.ffl.compliant }}</span>
                <span class="metric-label">Compliant</span>
              </div>
              <div class="metric-item">
                <span class="metric-value pending">{{ complianceStats.ffl.pending }}</span>
                <span class="metric-label">Pending</span>
              </div>
              <div class="metric-item">
                <span class="metric-value non-compliant">{{ complianceStats.ffl.nonCompliant }}</span>
                <span class="metric-label">Non-Compliant</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Activity -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Recent Activity</h3>
        </div>
        <div class="activity-list">
          <div v-for="activity in recentActivity" :key="activity.id" class="activity-item">
            <div class="activity-icon">
              <component :is="activity.icon" :size="16" />
            </div>
            <div class="activity-content">
              <div class="activity-title">{{ activity.title }}</div>
              <div class="activity-description">{{ activity.description }}</div>
              <div class="activity-time">{{ activity.time }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Weather Alerts -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Seasonal Weather Alerts</h3>
        </div>
        <div class="weather-alerts">
          <div v-for="alert in weatherAlerts" :key="alert.id" :class="`weather-alert ${alert.severity}`">
            <div class="alert-header">
              <component :is="alert.icon" :size="20" />
              <span class="alert-title">{{ alert.title }}</span>
            </div>
            <p class="alert-description">{{ alert.description }}</p>
            <div class="alert-projects">
              <span>Affects {{ alert.affectedProjects }} project(s)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
  ArcElement,
  PointElement,
  LineElement
} from 'chart.js'
import { Bar, Doughnut, Line } from 'vue-chartjs'
import { Shield, Lock, FileCheck, AlertTriangle, CloudRain, Sun, Snowflake, Plus } from 'lucide-vue-next'

ChartJS.register(
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
  ArcElement,
  PointElement,
  LineElement
)

export default {
  name: 'Dashboard',
  components: {
    Bar,
    Doughnut,
    Line,
    Shield,
    Lock,
    FileCheck,
    AlertTriangle,
    CloudRain,
    Sun,
    Snowflake,
    Plus
  },
  setup() {
    const projects = ref([])
    const loading = ref(true)

    // Mock data
    const mockProjects = [
      {
        id: 1,
        name: 'Valletta Residential Complex',
        status: 'active',
        predicted_duration: 180,
        current_season: 'spring',
        malta_standards: { standard_260: 'compliant' },
        ssl_compliance: 'compliant',
        ffl_compliance: 'pending',
        risk_scores: { delay: 0.25, quality: 0.15, cost: 0.20 }
      },
      {
        id: 2,
        name: 'Sliema Commercial Building',
        status: 'planning',
        predicted_duration: 240,
        current_season: 'summer',
        malta_standards: { standard_260: 'pending' },
        ssl_compliance: 'compliant',
        ffl_compliance: 'compliant',
        risk_scores: { delay: 0.45, quality: 0.30, cost: 0.35 }
      },
      {
        id: 3,
        name: 'Mdina Heritage Restoration',
        status: 'active',
        predicted_duration: 320,
        current_season: 'autumn',
        malta_standards: { standard_260: 'compliant' },
        ssl_compliance: 'compliant',
        ffl_compliance: 'compliant',
        risk_scores: { delay: 0.20, quality: 0.10, cost: 0.15 }
      },
      {
        id: 4,
        name: 'Gozo Industrial Facility',
        status: 'delayed',
        predicted_duration: 200,
        current_season: 'winter',
        malta_standards: { standard_260: 'non-compliant' },
        ssl_compliance: 'pending',
        ffl_compliance: 'non-compliant',
        risk_scores: { delay: 0.80, quality: 0.60, cost: 0.75 }
      }
    ]

    const stats = computed(() => {
      const total = projects.value.length
      const active = projects.value.filter(p => p.status === 'active').length
      const avgDuration = Math.round(
        projects.value.reduce((sum, p) => sum + p.predicted_duration, 0) / total || 0
      )
      
      const compliantProjects = projects.value.filter(p => 
        p.malta_standards.standard_260 === 'compliant' &&
        p.ssl_compliance === 'compliant' &&
        p.ffl_compliance === 'compliant'
      ).length
      
      const complianceRate = Math.round((compliantProjects / total) * 100) || 0

      return {
        totalProjects: total,
        activeProjects: active,
        avgDuration,
        complianceRate
      }
    })

    const statusChartData = computed(() => ({
      labels: ['Planning', 'Active', 'Completed', 'Delayed'],
      datasets: [
        {
          data: [
            projects.value.filter(p => p.status === 'planning').length,
            projects.value.filter(p => p.status === 'active').length,
            projects.value.filter(p => p.status === 'completed').length,
            projects.value.filter(p => p.status === 'delayed').length,
          ],
          backgroundColor: ['#ffc107', '#2c5aa0', '#28a745', '#dc3545'],
          borderWidth: 0
        }
      ]
    }))

    const riskChartData = computed(() => {
      const riskCounts = { low: 0, medium: 0, high: 0 }
      
      projects.value.forEach(project => {
        const maxRisk = Math.max(
          project.risk_scores.delay,
          project.risk_scores.quality,
          project.risk_scores.cost
        )
        
        if (maxRisk <= 0.3) riskCounts.low++
        else if (maxRisk <= 0.6) riskCounts.medium++
        else riskCounts.high++
      })

      return {
        labels: ['Low Risk', 'Medium Risk', 'High Risk'],
        datasets: [
          {
            label: 'Number of Projects',
            data: [riskCounts.low, riskCounts.medium, riskCounts.high],
            backgroundColor: ['#28a745', '#ffc107', '#dc3545'],
            borderWidth: 0
          }
        ]
      }
    })

    const seasonalChartData = computed(() => ({
      labels: ['Spring', 'Summer', 'Autumn', 'Winter'],
      datasets: [
        {
          label: 'Average Duration (days)',
          data: [180, 240, 200, 280],
          borderColor: '#2c5aa0',
          backgroundColor: 'rgba(44, 90, 160, 0.1)',
          tension: 0.4
        },
        {
          label: 'Risk Score',
          data: [0.3, 0.6, 0.4, 0.7],
          borderColor: '#dc3545',
          backgroundColor: 'rgba(220, 53, 69, 0.1)',
          tension: 0.4,
          yAxisID: 'y1'
        }
      ]
    }))

    const complianceStats = computed(() => {
      const stats = {
        standard_260: { compliant: 0, pending: 0, nonCompliant: 0 },
        ssl: { compliant: 0, pending: 0, nonCompliant: 0 },
        ffl: { compliant: 0, pending: 0, nonCompliant: 0 }
      }

      projects.value.forEach(project => {
        // Standard 260
        switch (project.malta_standards.standard_260) {
          case 'compliant': stats.standard_260.compliant++; break
          case 'pending': stats.standard_260.pending++; break
          case 'non-compliant': stats.standard_260.nonCompliant++; break
        }
        
        // SSL
        switch (project.ssl_compliance) {
          case 'compliant': stats.ssl.compliant++; break
          case 'pending': stats.ssl.pending++; break
          case 'non-compliant': stats.ssl.nonCompliant++; break
        }
        
        // FFL
        switch (project.ffl_compliance) {
          case 'compliant': stats.ffl.compliant++; break
          case 'pending': stats.ffl.pending++; break
          case 'non-compliant': stats.ffl.nonCompliant++; break
        }
      })

      return stats
    })

    const recentActivity = ref([
      {
        id: 1,
        icon: 'Plus',
        title: 'New project added',
        description: 'Valletta Residential Complex has been created',
        time: '2 hours ago'
      },
      {
        id: 2,
        icon: 'AlertTriangle',
        title: 'Risk assessment updated',
        description: 'Sliema Commercial Building risk level increased',
        time: '4 hours ago'
      },
      {
        id: 3,
        icon: 'Shield',
        title: 'Malta Standard 260 compliance achieved',
        description: 'Mdina Heritage Restoration passed compliance review',
        time: '1 day ago'
      }
    ])

    const weatherAlerts = ref([
      {
        id: 1,
        icon: 'CloudRain',
        title: 'Heavy Rain Expected',
        description: 'Weather forecast shows heavy rainfall for the next 3 days. Consider postponing outdoor concrete work.',
        severity: 'warning',
        affectedProjects: 2
      },
      {
        id: 2,
        icon: 'Sun',
        title: 'Optimal Weather Conditions',
        description: 'Perfect conditions for construction work expected this week. Consider accelerating outdoor tasks.',
        severity: 'info',
        affectedProjects: 3
      }
    ])

    const chartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
        },
      },
    }

    const barChartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false,
        },
      },
      scales: {
        y: {
          beginAtZero: true,
        },
      },
    }

    const lineChartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
        },
      },
      scales: {
        y: {
          type: 'linear',
          display: true,
          position: 'left',
          beginAtZero: true,
          title: {
            display: true,
            text: 'Duration (days)'
          }
        },
        y1: {
          type: 'linear',
          display: true,
          position: 'right',
          beginAtZero: true,
          max: 1,
          title: {
            display: true,
            text: 'Risk Score'
          },
          grid: {
            drawOnChartArea: false,
          },
        },
      },
    }

    onMounted(async () => {
      try {
        // Use mock data for now
        projects.value = mockProjects
        loading.value = false
      } catch (error) {
        console.error('Error loading projects:', error)
        projects.value = mockProjects
      } finally {
        loading.value = false
      }
    })

    return {
      projects,
      loading,
      stats,
      statusChartData,
      riskChartData,
      seasonalChartData,
      complianceStats,
      recentActivity,
      weatherAlerts,
      chartOptions,
      barChartOptions,
      lineChartOptions
    }
  }
}
</script>

<style scoped>
.dashboard {
  padding: 1rem 0;
}

.dashboard-header {
  margin-bottom: 2rem;
}

.dashboard-header h2 {
  margin: 0 0 1rem 0;
  color: #2c5aa0;
  font-size: 2rem;
}

.dashboard-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 1rem;
}

.stat-card {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
  text-align: center;
  border-left: 4px solid #2c5aa0;
}

.stat-value {
  font-size: 2.5rem;
  font-weight: 700;
  color: #2c5aa0;
  margin-bottom: 0.25rem;
}

.stat-label {
  color: #666;
  font-weight: 500;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 1.5rem;
}

.chart-container {
  height: 300px;
  padding: 1rem 0;
}

.compliance-overview {
  padding: 1rem 0;
}

.compliance-metric {
  margin-bottom: 1.5rem;
}

.metric-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
  color: #555;
  font-weight: 600;
}

.metric-stats {
  display: flex;
  gap: 1.5rem;
}

.metric-item {
  text-align: center;
}

.metric-value {
  display: block;
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 0.25rem;
}

.metric-value.compliant {
  color: #28a745;
}

.metric-value.pending {
  color: #ffc107;
}

.metric-value.non-compliant {
  color: #dc3545;
}

.metric-label {
  font-size: 0.875rem;
  color: #666;
}

.activity-list {
  padding: 1rem 0;
}

.activity-item {
  display: flex;
  gap: 1rem;
  padding: 1rem 0;
  border-bottom: 1px solid #f0f0f0;
}

.activity-item:last-child {
  border-bottom: none;
}

.activity-icon {
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  background: #e3f2fd;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #2c5aa0;
}

.activity-content {
  flex: 1;
}

.activity-title {
  font-weight: 600;
  color: #333;
  margin-bottom: 0.25rem;
}

.activity-description {
  color: #666;
  margin-bottom: 0.25rem;
}

.activity-time {
  font-size: 0.875rem;
  color: #999;
}

.weather-alerts {
  padding: 1rem 0;
}

.weather-alert {
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1rem;
  border-left: 4px solid;
}

.weather-alert.warning {
  background: #fff3cd;
  border-left-color: #ffc107;
}

.weather-alert.info {
  background: #d1ecf1;
  border-left-color: #17a2b8;
}

.alert-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
  font-weight: 600;
}

.alert-description {
  margin: 0 0 0.5rem 0;
  color: #666;
}

.alert-projects {
  font-size: 0.875rem;
  color: #777;
}

@media (max-width: 768px) {
  .dashboard-grid {
    grid-template-columns: 1fr;
  }
  
  .dashboard-stats {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .metric-stats {
    flex-direction: column;
    gap: 0.75rem;
  }
  
  .stat-value {
    font-size: 2rem;
  }
}
</style>