import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';
import {animate, state, style, transition, trigger} from '@angular/animations';
import {MatTableDataSource} from '@angular/material/table';
import {MatSort} from '@angular/material/sort';
import {AdapterHealth, ObserverService} from '../../../../_services/observer/observer.service';
import {AuthAdapterService} from '../../../../_services/auth-adapter/auth-adapter.service';
import {MatPaginator} from '@angular/material/paginator';

@Component({
  selector: 'app-services',
  templateUrl: './adapters.component.html',
  styleUrls: ['./adapters.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({height: '0px', minHeight: '0'})),
      state('expanded', style({height: '*'})),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ],
})

export class AdaptersComponent implements OnInit, AfterViewInit {
  displayedColumns: string[] = ['Contour', 'Type', 'AdapterVersion', 'SalVersion', 'StartTime', 'DownTime', 'LastStateUpdateTime', 'State', 'Action'];
  dataSource = new MatTableDataSource<AdapterHealth>(this.observer.SYSTEM_SERVICES_DATA);

  @ViewChild(MatPaginator, {static: true}) paginator: MatPaginator;
  @ViewChild(MatSort, {static: true}) sort: MatSort;

  message: string;

  constructor(public app: AppService, public observer: ObserverService, public authAdapter: AuthAdapterService) {
    this.app.MenuActive = 'system';
    this.app.MenuActiveItem = 'adapters';
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    this.app.navigate('home/system/adapters');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getServices();
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        // this.dataSource.sort.sort({id: 'LastStateUpdateTime', start: 'asc', disableClear: false});
        // setTimeout(() => {
        //   const sort = document.getElementsByClassName('mat-sort-header-sorted')[0] as HTMLElement;
        //   sort.click();
        // }, 100);
        clearInterval(interval);
      }
    }, 100);
  }

  selectTab(Type: string) {
    switch (Type) {
      case 'configuration': {
        this.getAdapterTypes();
        break;
      }
      default : {
        this.getServices();
        break;
      }
    }
  }

  getServices() {
    this.message = 'Getting Services...';
    this.observer.getSystemServices().then((result: AdapterHealth[]) => {
      this.observer.SYSTEM_SERVICES_DATA = result;
      this.dataSource = new MatTableDataSource<AdapterHealth>(this.observer.SYSTEM_SERVICES_DATA);
      this.dataSource.paginator = this.paginator;
      this.dataSource.sort = this.sort;
      this.message = null;
    }).catch(reject => {
      this.app.say('warn', 'Error: ' + reject.Error.Message, 100, null, null, 'OK');
    });
  }

  deleteService(service: AdapterHealth) {
    const dialog = this.app.dialogue('SubmitWarn', 'delete_forever',
      'Delete service record "' + service.Type + ' (' + service.Name + ')" ?',
      null, null, {Submit: 'Delete'});
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.observer.deleteAdapterHealth(service).then(result => {
          if (result === 'Success') {
            this.observer.SYSTEM_SERVICES_DATA.forEach((item, i) => {
              if (item === service) {
                this.observer.SYSTEM_SERVICES_DATA.splice(i, 1);
                this.dataSource = new MatTableDataSource<AdapterHealth>(this.observer.SYSTEM_SERVICES_DATA);
                this.dataSource.sort = this.sort;
              }
            });
          }
        }).catch(reject => {
          this.app.say('warn', 'Error: ' + reject, 100, undefined, undefined, 'OK');
        });
      }
    });
  }

  getAdapterTypes() {
    this.message = 'Getting Adapter Types...';
    this.observer.getAdapterTypes().then((result) => {
      this.observer.SYSTEM_TYPES_DATA = result;
      this.message = null;
    }).catch(() => {
      this.message = null;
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
