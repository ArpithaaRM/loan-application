# Bootstrap Integration for Angular 17 Loan Application

## Install Dependencies
```bash
# Navigate to your Angular project root
cd Quickfund

# Install Bootstrap and dependencies
npm install bootstrap@5.3.2
npm install @ng-bootstrap/ng-bootstrap
npm install @popperjs/core

# Install Lucide Icons for Angular
npm install lucide-angular

# Install Angular Forms (should already be available)
npm install @angular/forms
```

## Configure Bootstrap in angular.json
Add to your `angular.json` under "styles" and "scripts":

```json
{
  "styles": [
    "node_modules/bootstrap/dist/css/bootstrap.min.css",
    "src/styles.css"
  ],
  "scripts": [
    "node_modules/bootstrap/dist/js/bootstrap.bundle.min.js"
  ]
}
```

## Update styles.css
Add Bootstrap import and custom overrides:
```css
@import '~bootstrap/dist/css/bootstrap.min.css';
@import './styles/globals.css';

/* Custom Bootstrap overrides */
:root {
  --bs-primary: var(--primary);
  --bs-secondary: var(--secondary);
  --bs-success: #198754;
  --bs-info: #0dcaf0;
  --bs-warning: #ffc107;
  --bs-danger: var(--destructive);
  --bs-light: #f8f9fa;
  --bs-dark: #212529;
}
```