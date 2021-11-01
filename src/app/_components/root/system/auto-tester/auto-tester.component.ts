import {Component, OnInit, ViewChild} from '@angular/core';
import {
  AdminAreaService,
  Scheduled,
  TesterCheck,
  TesterCheckConfigure,
  TesterMethod,
  TesterSection
} from '../../../../_services/admin-area/admin-area.service';
import {AppService} from '../../../../_services/app/app.service';
import {MatTableDataSource} from '@angular/material/table';
import {animate, state, style, transition, trigger} from '@angular/animations';
import {MatSort} from '@angular/material/sort';
import {MatTabGroup} from '@angular/material/tabs';
import {MatPaginator} from '@angular/material/paginator';

@Component({
  selector: 'app-auto-tester',
  templateUrl: './auto-tester.component.html',
  styleUrls: ['./auto-tester.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({height: '0px', minHeight: '0'})),
      state('expanded', style({height: '*'})),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ]
})
export class AutoTesterComponent implements OnInit {
  IncludeDisabledTesterSections: boolean = true;
  @ViewChild(MatSort, {static: false}) sort: MatSort;
  @ViewChild('TabGroup', {static: true}) TabGroup: MatTabGroup;
  message: string;

  TesterSections: TesterSection[] = [];
  TesterSectionMethods: TesterMethod[] = [];
  displayedColumns: string[] = ['Id', 'Name', 'Description', 'Type', 'Action'];
  dataSource = new MatTableDataSource<any>([]);
  expandedSection: TesterSection | null;
  expandedMethod: TesterMethod | null;
  expandedCheck: TesterCheck | null;

  CurrentType: string;
  CurrentTab: number = 0;
  paginator: MatPaginator;
  paginatorPageIndex: number = 0;
  pageSize: number;

  constructor(public app: AppService, private admin: AdminAreaService) {
    this.app.MenuActive = 'system';
    this.app.MenuActiveItem = 'tester';
    this.app.getStorage('TesterPageSize').then(result => {
      this.pageSize = result ? Number(result) : 5;
    });
    this.app.getStorage('IncludeDisabledTesterSections').then(result => {
      this.IncludeDisabledTesterSections = result === 'true';
    });
  }

  @ViewChild('paginator', {static: false}) set Paginator(paginator: MatPaginator) {
    this.paginator = paginator;
    if (this.paginator) {
      this.pageSize = this.paginator.pageSize;
      this.app.setStorage('TesterPageSize', this.paginator.pageSize);
      if (this.paginator.pageIndex > 0) {
        this.paginatorPageIndex = this.paginator.pageIndex;
      }
      this.dataSource.paginator = this.paginator;
    }
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    this.app.navigate('home/system/tester');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getSections();
        clearInterval(interval);
      }
    }, 100);
  }

  getSections() {
    this.message = 'Getting Sections...';
    this.TesterSections = [];
    this.dataSource = new MatTableDataSource<any>(this.TesterSections);
    this.admin.testerSectionsGetAll(false).then(result => {
      this.TesterSections = result;
      this.TesterSections.forEach(item => {
        item.MethodsSource = new MatTableDataSource<TesterMethod>([]);
      });
      this.dataSource = new MatTableDataSource<any>(this.TesterSections);
      this.dataSource.sort = this.sort;
      this.message = null;
    });
  }

  addSection() {

  }

  blockSection(section) {
    console.log(section);
  }

  getSectionMethods(section: TesterSection) {
    this.admin.testerMethodsBySection(section.Id).then(result => {
      result.forEach(item => {
        item.CheckSource = new MatTableDataSource<TesterCheck>([]);
      });
      section.MethodsSource = new MatTableDataSource<TesterMethod>(result);
    });
  }

  getMethodChecks(method: TesterMethod) {
    this.admin.testerChecksBySection(method.SectionId, this.IncludeDisabledTesterSections).then(result => {
      result.forEach(item => {
        item.ConfigureSource = new MatTableDataSource<TesterCheckConfigure>([]);
      });
      method.CheckSource = new MatTableDataSource<TesterCheck>(result);
    });
  }

  getCheckConfigure(check: TesterCheck) {
    this.admin.testerCheckConfiguresByCheck(check.Id).then(result => {
      check.ConfigureSource = new MatTableDataSource<TesterCheckConfigure>(result);
    });
  }

  expandSection(section: TesterSection | null) {
    if (section) {
      this.getSectionMethods(section);
    }
    this.expandedSection = section;
  }

  expandMethod(method: TesterMethod | null) {
    if (method) {
      this.getMethodChecks(method);
    }
    this.expandedMethod = method;
  }

  expandCheck(check: TesterCheck | null) {
    if (check) {
      this.getCheckConfigure(check);
    }
    this.expandedCheck = check;
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  selectTab(Event, Type: string) {
    switch (Type) {
      case '': {
        this.TabGroup.selectedIndex = this.CurrentTab;
        // this.addAccountingType();
        break;
      }
      default : {
        if (this.CurrentType !== Type) {
          this.CurrentType = Type;
          this.CurrentTab = Event.index;
          // this.getAccountsByType(Type);
        }
        break;
      }
    }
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
