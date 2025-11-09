# Malta Construction AI Project Scheduler

AI-powered project scheduling application for Malta's building construction industry with seasonal predictions and Malta Standard 260 compliance.

## Features

### 🏗️ Construction Management
- **Malta Standard 260 Compliance**: Built-in compliance tracking
- **SSL & FFL Management**: Site Safety License and Finishing Floor Level tracking
- **Seasonal Optimization**: Malta climate-specific construction planning

### 🤖 AI-Powered Features
- **Seasonal Predictions**: Weather-based scheduling recommendations
- **Resource Optimization**: AI-driven resource allocation
- **Risk Assessment**: Automated project risk evaluation

### 👥 User Management
- **Role-Based Access**: Project Manager, Site Supervisor, Compliance Officer
- **Secure Authentication**: JWT-based user authentication
- **Malta-Themed Interface**: Local flag and cultural elements

## Technology Stack

### Frontend (Vue.js)
- **Vue 3**: Progressive JavaScript framework
- **Vue Router 4**: Client-side routing with authentication guards
- **Chart.js**: Interactive data visualization
- **Lucide Icons**: Modern icon system
- **Reactive Authentication**: Centralized state management

### Backend (Planned)
- **Laravel**: PHP framework for robust API development
- **Python ML**: Machine learning microservices
- **MySQL**: Database management

## Quick Start

### Prerequisites
- Node.js 16+
- npm or yarn

### Installation

1. **Clone Repository**
   ```bash
   git clone [repository-url]
   cd malta-construction-ai
   ```

2. **Install Frontend Dependencies**
   ```bash
   cd frontend-vue
   npm install
   ```

3. **Start Development Server**
   ```bash
   npm run serve
   ```

4. **Access Application**
   - Local: http://localhost:8080/
   - Network: http://10.142.193.205:8080/

### Demo Accounts

**Project Manager**
- Username: mario.fenech
- Email: mario@malta-construction.mt
- Role: Project oversight and planning

**Site Supervisor**
- Username: anna.borg
- Email: anna@malta-construction.mt
- Role: On-site management and safety

**Compliance Officer**
- Username: david.mifsud
- Email: david@malta-construction.mt
- Role: Malta Standard 260 compliance

## Project Structure

```
frontend-vue/
├── src/
│   ├── views/           # Application pages
│   │   ├── Login.vue    # Authentication page
│   │   ├── Dashboard.vue # Main dashboard
│   │   └── ...
│   ├── services/        # Business logic
│   │   └── auth.js      # Authentication service
│   ├── router/          # Route configuration
│   │   └── index.js     # Router with guards
│   └── App.vue          # Main application component
└── ...
```

## Malta Construction Standards

### Standard 260 Compliance
- **Building Safety Regulations**: Automated compliance checking
- **Documentation**: Digital permit and certificate tracking
- **Reporting**: Malta regulatory reporting automation

### Local Requirements
- **SSL (Site Safety License)**: Digital tracking and renewal alerts
- **FFL (Finishing Floor Level)**: Precise elevation management
- **Weather Adaptations**: Malta Mediterranean climate considerations

## Development Roadmap

### Phase 1 ✅ (Completed)
- [x] Vue.js frontend foundation
- [x] Authentication system
- [x] Malta-themed UI components
- [x] Reactive state management

### Phase 2 🔄 (In Progress)
- [ ] Laravel backend API
- [ ] Database schema implementation
- [ ] Python ML microservices
- [ ] Advanced project scheduling

### Phase 3 📋 (Planned)
- [ ] AI seasonal predictions
- [ ] Malta weather integration
- [ ] Advanced reporting dashboard
- [ ] Mobile application

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/malta-compliance`)
3. Commit changes (`git commit -am 'Add Malta Standard 260 tracking'`)
4. Push to branch (`git push origin feature/malta-compliance`)
5. Create Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Malta-Specific Resources

- [Malta Environment and Planning Authority](https://www.pa.org.mt/)
- [Malta Standards Authority](https://www.msa.org.mt/)
- [Malta Building and Construction Authority](https://bca.gov.mt/)

## Contact

For questions about Malta building standards integration or project scheduling:
- Email: info@malta-construction-ai.mt
- Website: https://malta-construction-ai.mt

---

🇲🇹 **Built with pride in Malta** 🇲🇹