import { Component } from '@angular/core';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzStatisticModule } from 'ng-zorro-antd/statistic';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzIconModule } from 'ng-zorro-antd/icon';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    NzCardModule,
    NzStatisticModule,
    NzGridModule,
    NzIconModule
  ],
  template: `
    <div class="dashboard">
      <h1 class="dashboard__title">IAM Dashboard</h1>
      <p class="dashboard__description">Welcome to Identity and Access Management system</p>
      
      <div nz-row [nzGutter]="16" class="dashboard__grid">
        <div nz-col [nzSpan]="6">
          <nz-card>
            <nz-statistic 
              [nzValue]="1234" 
              [nzTitle]="'Total Users'"
              [nzPrefix]="userIconTemplate">
            </nz-statistic>
            <ng-template #userIconTemplate>
              <span nz-icon nzType="user" nzTheme="outline"></span>
            </ng-template>
          </nz-card>
        </div>
        
        <div nz-col [nzSpan]="6">
          <nz-card>
            <nz-statistic 
              [nzValue]="45" 
              [nzTitle]="'Active Roles'"
              [nzPrefix]="roleIconTemplate">
            </nz-statistic>
            <ng-template #roleIconTemplate>
              <span nz-icon nzType="safety" nzTheme="outline"></span>
            </ng-template>
          </nz-card>
        </div>
        
        <div nz-col [nzSpan]="6">
          <nz-card>
            <nz-statistic 
              [nzValue]="89" 
              [nzTitle]="'Policies'"
              [nzPrefix]="policyIconTemplate">
            </nz-statistic>
            <ng-template #policyIconTemplate>
              <span nz-icon nzType="file-protect" nzTheme="outline"></span>
            </ng-template>
          </nz-card>
        </div>
        
        <div nz-col [nzSpan]="6">
          <nz-card>
            <nz-statistic 
              [nzValue]="12" 
              [nzTitle]="'Applications'"
              [nzPrefix]="appIconTemplate">
            </nz-statistic>
            <ng-template #appIconTemplate>
              <span nz-icon nzType="appstore" nzTheme="outline"></span>
            </ng-template>
          </nz-card>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard {
      padding: 24px;
      
      &__title {
        font-size: 2rem;
        font-weight: 700;
        color: #1f2937;
        margin: 0 0 0.5rem 0;
      }
      
      &__description {
        color: #6b7280;
        margin: 0 0 2rem 0;
      }
      
      &__grid {
        margin-top: 24px;
      }
    }

    :host ::ng-deep .anticon {
      font-size: 24px;
      margin-right: 8px;
    }
  `]
})
export class DashboardComponent {}
