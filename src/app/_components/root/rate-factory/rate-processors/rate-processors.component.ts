import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {MatSort} from '@angular/material/sort';
import {MatTableDataSource} from '@angular/material/table';
import {Processor, RateFactoryService} from '../../../../_services/rate-factory/rate-factory.service';
import {AppService} from '../../../../_services/app/app.service';

@Component({
  selector: 'app-rate-processors',
  templateUrl: './rate-processors.component.html',
  styleUrls: ['./rate-processors.component.scss']
})
export class RateProcessorsComponent implements OnInit, AfterViewInit {
  displayedColumns: string[] = ['Id', 'Module', 'Name', 'Scheme', 'Action'];
  dataSource = new MatTableDataSource<Processor>(this.rateFactory.RATE_FACTORY_PROCESSORS_DATA);
  @ViewChild(MatSort, {static: true}) sort: MatSort;

  message: string;

  constructor(public app: AppService, public rateFactory: RateFactoryService) {
    this.app.MenuActive = 'rateFactory';
    this.app.MenuActiveItem = 'processors';
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    this.app.navigate('home/rate-factory/processors');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getProcessors();
        this.dataSource.sort = this.sort;
        clearInterval(interval);
      }
    }, 100);
  }

  getProcessors() {
    this.message = 'Getting Processors...';
    this.rateFactory.getProcessors().then(resolve => {
      resolve.forEach(item => {
        item.Scheme = JSON.stringify(JSON.parse(item.Scheme), null, 2);
      });
      this.rateFactory.RATE_FACTORY_PROCESSORS_DATA = resolve;
      this.dataSource = new MatTableDataSource<Processor>(this.rateFactory.RATE_FACTORY_PROCESSORS_DATA);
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
