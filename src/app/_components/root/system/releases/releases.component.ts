import {AfterViewInit, Component} from '@angular/core';
import {AdminAreaService, Release, Scheduled} from '../../../../_services/admin-area/admin-area.service';
import {MatTableDataSource} from '@angular/material/table';
import {AppService} from '../../../../_services/app/app.service';

@Component({
  selector: 'app-releases',
  templateUrl: './releases.component.html',
  styleUrls: ['./releases.component.scss']
})

export class ReleasesComponent implements AfterViewInit {
  RELEASES: Release[] = [];
  dataColumns = ['Version', 'TimeStamp', 'AuthId', 'Action'];
  dataSource = new MatTableDataSource<Release>(this.RELEASES);
  message: string;

  constructor(public app: AppService, public admin: AdminAreaService) {
    this.app.MenuActive = 'system';
    this.app.MenuActiveItem = 'releases';
  }

  ngAfterViewInit() {
    this.app.navigate('home/system/releases');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getReleases(false, 10);
        clearInterval(interval);
      }
    }, 100);
  }

  getReleases(More: boolean, Count: number) {
    this.message = 'Getting Releases...';
    let Version = null;
    if (More) {
      Version = this.RELEASES[this.RELEASES.length - 1]?.Version;
    }
    this.admin.getAllRelease(Count, Version).then(result => {
      if (result.length <= 0) {
        this.app.say('accent', 'No more entries');
        this.message = null;
      } else {
        result.forEach(item => {
          item.TimeStamp = new Date(item.TimeStamp).toLocaleString('RU');
        });
        if (More) {
          this.RELEASES = this.RELEASES.concat(result);
        } else {
          this.RELEASES = result;
        }
        this.RELEASES.sort((a, b) => {
          if (a.TimeStamp > b.TimeStamp) {
            return -1;
          }
          if (a.TimeStamp < b.TimeStamp) {
            return 1;
          }
        });
        this.dataSource = new MatTableDataSource<Release>(this.RELEASES);
        this.message = null;
      }
    });
  }

  addRelease() {

  }

  applyDataSourceFilter(filterValue: string, dataSource: MatTableDataSource<any>) {
    dataSource.filterPredicate =
      (data: Scheduled, filters: string) => {
        const matchFilter = [];
        const filterArray = filters.split('+');
        const columns = (<any> Object).values(data);

        filterArray.forEach(filter => {
          const customFilter = [];
          columns.forEach(column => customFilter.push(column ? column.toString().toLowerCase().includes(filter) : null));
          matchFilter.push(customFilter.some(Boolean)); // OR
        });

        return matchFilter.every(Boolean); // AND
      };

    dataSource.filter = filterValue ? filterValue.trim().toLowerCase() : '';
  }
}
