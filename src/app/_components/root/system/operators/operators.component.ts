import {AfterViewInit, Component, OnInit} from '@angular/core';
// import {MatSort} from '@angular/material/sort';
// import {AppService} from '../../../../_services/app/app.service';
// import {AdminAreaService, Operator} from '../../../../_services/admin-area/admin-area.service';
// import {MatTableDataSource} from '@angular/material/table';

@Component({
  selector: 'app-operators',
  templateUrl: './operators.component.html',
  styleUrls: ['./operators.component.scss']
})
export class OperatorsComponent implements OnInit, AfterViewInit {
  // displayedColumns: string[] = ['AuthId', 'MercId', 'Name', 'Created', 'Updated', 'AdditionalData', 'Action'];
  // dataSource = new MatTableDataSource<Operator>(this.admin.SYSTEM_OPERATORS_DATA);
  // @ViewChild(MatSort, {static: true}) sort: MatSort;
  //
  // message: string;
  //
  // constructor(public app: AppService, public admin: AdminAreaService) {
  //   this.app.MenuActive = 'system';
  //   this.app.MenuActiveItem = 'operators';
  // }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    // this.app.navigate('home/system/operators');
    // const interval = setInterval(() => {
    //   if (this.app.Authorized) {
    //     this.getOperators();
    //     this.dataSource.sort = this.sort;
    //     clearInterval(interval);
    //   }
    // }, 100);
  }

  // getOperators() {
  //   this.message = 'Getting Operators...';
  //   this.admin.getOperators().then(resolve => {
  //     resolve.forEach(operator => {
  //       operator.Created = new Date(operator.Created).toLocaleString('RU');
  //       operator.Updated = new Date(operator.Updated).toLocaleString('RU');
  //       operator.AdditionalData = JSON.stringify(operator.AdditionalData, null, 2);
  //     });
  //     this.admin.SYSTEM_OPERATORS_DATA = resolve;
  //     this.dataSource = new MatTableDataSource<Operator>(this.admin.SYSTEM_OPERATORS_DATA);
  //     this.sort.direction = 'asc';
  //     this.sort.active = 'AuthId';
  //     this.dataSource.sort = this.sort;
  //     this.message = null;
  //   }).catch(reject => {
  //     this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
  //   });
  // }
  //
  // addOperator() {
  //   const dialog = this.app.dialogue('Operator', 'add_circle',
  //     'Create Operator', null, null, {
  //       edit: false,
  //       width: '40%',
  //       Submit: 'Create'
  //     });
  //   dialog.afterClosed().subscribe(() => {
  //     if (dialog.componentInstance.Submit) {
  //       const NewOperator = {
  //         Name: dialog.componentInstance.Operator.get('Name').value,
  //         Surname: dialog.componentInstance.Operator.get('Surname').value,
  //         AuthId: dialog.componentInstance.Operator.get('AuthId').value,
  //         MercId: dialog.componentInstance.Operator.get('MercId').value,
  //         AdditionalData: JSON.parse(dialog.componentInstance.AdditionalData.codeMirror.getValue())
  //       } as Operator;
  //       this.admin.createOperator(NewOperator).then(resolve => {
  //         resolve.Created = new Date(resolve.Created).toLocaleString('RU');
  //         resolve.Updated = new Date(resolve.Updated).toLocaleString('RU');
  //         resolve.AdditionalData = JSON.stringify(resolve.AdditionalData, null, 2);
  //         this.admin.SYSTEM_OPERATORS_DATA.push(resolve);
  //         this.dataSource = new MatTableDataSource<Operator>(this.admin.SYSTEM_OPERATORS_DATA);
  //         this.sort.direction = 'asc';
  //         this.sort.active = 'AuthId';
  //         this.dataSource.sort = this.sort;
  //         this.message = null;
  //       }).catch(reject => {
  //         this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
  //       });
  //     }
  //   });
  // }
  //
  // updateOperator(operator: Operator) {
  //   const dialog = this.app.dialogue('Operator', 'edit_note',
  //     'Edit Operator', null, null, {
  //       edit: false,
  //       width: '40%',
  //       Submit: 'Save'
  //     });
  //   dialog.afterOpened().subscribe(() => {
  //     dialog.componentInstance.Operator.get('Name').setValue(operator.Name);
  //     dialog.componentInstance.Operator.get('Surname').setValue(operator.Surname);
  //     dialog.componentInstance.Operator.get('AuthId').setValue(operator.AuthId);
  //     dialog.componentInstance.Operator.get('MercId').setValue(operator.MercId);
  //     dialog.componentInstance.AdditionalData.codeMirror.setValue(operator.AdditionalData.toString());
  //   });
  //   dialog.afterClosed().subscribe(() => {
  //     if (dialog.componentInstance.Submit) {
  //       const updateOperator = {
  //         AuthId: operator.AuthId,
  //         Name: dialog.componentInstance.Operator.get('Name').value,
  //         Surname: dialog.componentInstance.Operator.get('Surname').value,
  //         MercId: dialog.componentInstance.Operator.get('MercId').value,
  //         AdditionalData: JSON.parse(dialog.componentInstance.AdditionalData.codeMirror.getValue()),
  //       } as Operator;
  //       this.admin.updateOperator(updateOperator).then(resolve => {
  //         resolve.Created = new Date(resolve.Created).toLocaleString('RU');
  //         resolve.Updated = new Date(resolve.Updated).toLocaleString('RU');
  //         resolve.AdditionalData = JSON.stringify(resolve.AdditionalData, null, 2);
  //         this.admin.SYSTEM_OPERATORS_DATA.forEach(item => {
  //           if (operator.AuthId === item.AuthId) {
  //             Object.assign(item, resolve);
  //           }
  //         });
  //         this.message = null;
  //       }).catch(reject => {
  //         this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
  //       });
  //     }
  //   });
  // }
  //
  // blockOperator(Operator: Operator) {
  //   const enabled = Operator.Enabled;
  //   this.admin.operatorChangeActivity(Operator.AuthId).then(resolve => {
  //     Operator.Enabled = resolve.Enabled;
  //   }).catch(reject => {
  //     Operator.Enabled = enabled;
  //     this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
  //   });
  // }
  //
  // applyFilter(event: Event) {
  //   const filterValue = (event.target as HTMLInputElement).value;
  //   this.dataSource.filter = filterValue.trim().toLowerCase();
  //   if (this.dataSource.paginator) {
  //     this.dataSource.paginator.firstPage();
  //   }
  // }

}
