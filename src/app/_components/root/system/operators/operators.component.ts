import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {MatSort} from '@angular/material/sort';
import {AppService} from '../../../../_services/app/app.service';
import {AdminAreaService, Operator} from '../../../../_services/admin-area/admin-area.service';
import {MatTableDataSource} from '@angular/material/table';
import {AdapterInfoService} from '../../../../_services/adapter-info/adapter-info.service';

@Component({
  selector: 'app-operators',
  templateUrl: './operators.component.html',
  styleUrls: ['./operators.component.scss']
})
export class OperatorsComponent implements OnInit, AfterViewInit {
  displayedColumns: string[] = ['AuthId', 'MercId', 'Name', 'AdditionalData', 'Action'];
  dataSource = new MatTableDataSource<Operator>(this.admin.SYSTEM_OPERATORS_DATA);
  @ViewChild(MatSort, {static: true}) sort: MatSort;

  message: string;

  constructor(public app: AppService, public admin: AdminAreaService, private adapterInfo: AdapterInfoService) {
    this.app.MenuActive = 'system';
    this.app.MenuActiveItem = 'operators';
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    this.app.navigate('home/system/operators');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getOperators();
        this.dataSource.sort = this.sort;
        clearInterval(interval);
      }
    }, 100);
  }

  getOperators() {
    this.message = 'Getting Operators...';
    this.adapterInfo.sendCommand('OperatorsManager', 'GetOperators', {}).then(resolve => {
      resolve.Result.Operators.forEach(operator => {
        operator.AdditionalData = JSON.stringify(operator.AdditionalData, null, 2);
      });
      this.admin.SYSTEM_OPERATORS_DATA = resolve.Result.Operators;
      this.dataSource = new MatTableDataSource<Operator>(this.admin.SYSTEM_OPERATORS_DATA);
      this.dataSource.sort = this.sort;
      this.message = null;
    }).catch(reject => {
      this.message = 'Error: ' + reject;
    });
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

}
