import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import { ShiftProvider } from './store/shiftStore.tsx'
import { StaffProvider } from './store/staffStore.tsx'
import { TicketProvider } from './store/ticketStore.tsx'
import { UIProvider } from './store/uiStore.tsx'
import { AssetProvider } from './store/assetStore.tsx'
import { ChecklistProvider } from './store/checklistStore.tsx'
import { LeaveProvider } from './store/leaveStore.tsx'
import { ServiceRequestProvider } from './store/serviceRequestStore.tsx'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <UIProvider>
      <StaffProvider>
        <AssetProvider>
          <ChecklistProvider>
            <ShiftProvider>
              <TicketProvider>
                <LeaveProvider>
                  <ServiceRequestProvider>
                    <App />
                  </ServiceRequestProvider>
                </LeaveProvider>
              </TicketProvider>
            </ShiftProvider>
          </ChecklistProvider>
        </AssetProvider>
      </StaffProvider>
    </UIProvider>
  </React.StrictMode>,
)
