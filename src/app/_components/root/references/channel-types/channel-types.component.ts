import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {ReferencesService, Type} from '../../../../_services/references/references.service';
import {MatSort} from '@angular/material/sort';
import {AppService} from '../../../../_services/app/app.service';
import {MatTableDataSource} from '@angular/material/table';

@Component({
  selector: 'app-channel-types',
  templateUrl: './channel-types.component.html',
  styleUrls: ['./channel-types.component.scss']
})
export class ChannelTypesComponent implements OnInit, AfterViewInit {
  displayedColumns: string[] = ['Name', 'Description', 'Action'];
  dataSource = new MatTableDataSource<Type>(this.references.CHANNEL_TYPE_DATA);
  @ViewChild(MatSort, {static: true}) sort: MatSort;

  message: string;

  constructor(public app: AppService, public references: ReferencesService) {
    this.app.MenuActive = 'references';
    this.app.MenuActiveItem = 'channel-type';
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    this.app.navigate('home/references/channel-type');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getChannelType();
        this.sort.direction = 'asc';
        this.sort.active = 'Id';
        this.dataSource.sort = this.sort;
        clearInterval(interval);
      }
    }, 100);
  }

  getChannelType() {
    this.message = 'Getting Channel Type...';
    this.references.getChannelType().then(resolve => {
      this.references.CHANNEL_TYPE_DATA = resolve;
      this.dataSource = new MatTableDataSource<Type>(this.references.CHANNEL_TYPE_DATA);
      this.sort.direction = 'asc';
      this.sort.active = 'Id';
      this.dataSource.sort = this.sort;
      this.message = null;
    }).catch(reject => {
      this.message = 'Error';
      if (reject) {
        this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
      }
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
