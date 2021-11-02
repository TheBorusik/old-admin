import {AfterViewInit, Component, ViewChild} from '@angular/core';
import {
  AdminAreaService,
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
export class AutoTesterComponent implements AfterViewInit {
  IncludeDisabledTesterSections: boolean = true;
  @ViewChild(MatSort, {static: false}) sort: MatSort;
  @ViewChild('TabGroup', {static: true}) TabGroup: MatTabGroup;
  message: string;

  TesterSections: TesterSection[] = [];
  TesterSectionMethods: TesterMethod[] = [];
  displayedColumns: string[] = ['Id', 'Name', 'Description', 'Type', 'Action'];
  displayedShortColumns: string[] = ['Id', 'Name', 'Description', 'Action'];
  dataSource = new MatTableDataSource<any>([]);
  expandedSection: TesterSection | null;
  expandedMethod: TesterMethod | null;
  expandedCheck: TesterCheck | null;
  expandedConfigure: TesterCheckConfigure | null;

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
      console.log(result);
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
    this.admin.testerSectionsGetAll(this.IncludeDisabledTesterSections).then(result => {
      result.sort((a, b) => {
        if (a.Id < b.Id) {
          return 1;
        }
        if (a.Id > b.Id) {
          return -1;
        }
        return 0;
      });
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
    const newSection = {
      Id: null,
      Name: '',
      Description: '',
      Type: '',
      Enabled: false,
      MethodsSource: new MatTableDataSource<TesterMethod>(),
      Edited: true
    } as TesterSection;
    const Sections = this.dataSource.data;
    Sections.unshift(newSection);
    this.dataSource = new MatTableDataSource<TesterSection>(Sections);
  }

  addMethod(section: TesterSection) {
    const newMethod = {
      Id: null,
      SectionId: section.Id,
      Name: '',
      Description: '',
      Type: '',
      Context: '{}',
      CheckSource: new MatTableDataSource<TesterCheck>(),
      Edited: true
    } as TesterMethod;
    const Methods = section.MethodsSource.data;
    Methods.unshift(newMethod);
    section.MethodsSource = new MatTableDataSource<TesterMethod>(Methods);
    this.expandedMethod = newMethod;
  }

  addCheck(section: TesterSection, method: TesterMethod) {

  }

  addConfigure(section: TesterSection, method: TesterMethod, check: TesterCheck) {

  }

  expandSection(section: TesterSection | null) {
    if (section && section.Id) {
      this.admin.testerMethodsBySection(section.Id)
        .then(result => {
          result.forEach(item => {
            item.Context = JSON.stringify(item.Context, null, 2);
            item.CheckSource = new MatTableDataSource<TesterCheck>([]);
          });
          section.MethodsSource = new MatTableDataSource<TesterMethod>(result);
          this.expandedSection = section;
        })
        .catch(() => {
          this.expandedSection = null;
        });
    } else {
      this.expandedSection = null;
    }
    this.expandedMethod = null;
    this.expandedCheck = null;
    this.expandedConfigure = null;
  }

  expandMethod(method: TesterMethod | null) {
    if (method) {
      this.admin.testerChecksBySection(method.SectionId, this.IncludeDisabledTesterSections)
        .then(result => {
          result.forEach(item => {
            item.Context = JSON.stringify(item.Context, null, 2);
            item.ConfigureSource = new MatTableDataSource<TesterCheckConfigure>([]);
          });
          method.CheckSource = new MatTableDataSource<TesterCheck>(result);
          this.expandedMethod = method;
        })
        .catch(() => {
          this.expandedMethod = null;
        });
    } else {
      this.expandedMethod = null;
    }
    this.expandedCheck = null;
    this.expandedConfigure = null;
  }

  expandCheck(check: TesterCheck | null) {
    if (check) {
      this.admin.testerCheckConfiguresByCheck(check.Id).then(result => {
        result.forEach(item => {
          item.Context = JSON.stringify(item.Context, null, 2);
        });
        check.ConfigureSource = new MatTableDataSource<TesterCheckConfigure>(result);
        this.expandedCheck = check;
      }).catch(() => {
        this.expandedCheck = null;
      });
    } else {
      this.expandedCheck = null;
    }
    this.expandedConfigure = null;
  }

  expandConfigure(configure: TesterCheckConfigure | null) {
    this.expandedConfigure = configure;
  }

  changeActivitySection(section: TesterSection) {
    const enabled = !section.Enabled;
    const UpsertSection = {...section, Enabled: enabled};
    delete UpsertSection.Edited;
    delete UpsertSection.MethodsSource;
    this.admin.testerSectionUpsert(UpsertSection)
      .then(result => {
        Object.assign(section, result);
      })
      .catch(() => {
        section.Enabled = !enabled;
      });
  }

  changeActivityCheck(check: TesterCheck) {
    const enabled = !check.Enabled;
    const UpsertCheck = {...check, Enabled: enabled, Context: JSON.parse(check.Context)};
    delete UpsertCheck.ConfigureSource;
    this.admin.testerCheckUpsert(UpsertCheck)
      .then(result => {
        result.Context = JSON.stringify(result.Context, null, 2);
        Object.assign(check, result);
      })
      .catch(() => {
        check.Enabled = !enabled;
      });
  }

  changeActivityConfigure(configure: TesterCheckConfigure) {
    const enabled = !configure.Enabled;
    const UpsertConfigure = {...configure, Enabled: enabled, Context: JSON.parse(configure.Context)};
    this.admin.testerCheckConfigureUpsert(UpsertConfigure)
      .then(result => {
        result.Context = JSON.stringify(result.Context, null, 2);
        Object.assign(configure, result);
      })
      .catch(() => {
        configure.Enabled = !enabled;
      });
  }

  upsertSection(section: TesterSection) {
    const UpsertSection = {...section};
    delete UpsertSection.Edited;
    delete UpsertSection.MethodsSource;
    this.admin.testerSectionUpsert(UpsertSection)
      .then(result => {
        Object.assign(section, result);
      })
      .catch(() => {
        section.Edited = true;
      });
  }

  upsertMethod(method: TesterMethod) {
    const UpsertMethod = {...method,  Context: JSON.parse(method.Context)};
    delete UpsertMethod.Edited;
    delete UpsertMethod.CheckSource;
    this.admin.testerMethodUpsert(UpsertMethod)
      .then(result => {
        result.Context = JSON.stringify(result.Context, null, 2);
        Object.assign(method, result);
      })
      .catch(() => {
        method.Edited = true;
      });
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

}
