import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {
  OperationTypeNode, ReferencesService,
} from '../../../../_services/references/references.service';
import {MatSort} from '@angular/material/sort';
import {AppService} from '../../../../_services/app/app.service';
import {Validators} from '@angular/forms';
import {NestedTreeControl} from "@angular/cdk/tree";
import {MatTreeNestedDataSource} from "@angular/material/tree";


@Component({
  selector: 'app-operation-types',
  templateUrl: './operation-types.component.html',
  styleUrls: ['./operation-types.component.scss']
})
export class OperationTypesComponent implements OnInit, AfterViewInit {
  displayedColumns: string[] = ['PaymentMethod', 'Description', 'Action'];
  @ViewChild(MatSort, {static: true}) sort: MatSort;

  message: string;

  constructor(public app: AppService, public references: ReferencesService) {
    this.app.MenuActive = 'references';
    this.app.MenuActiveItem = 'operation-type';
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    this.app.navigate('home/references/operation-type');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getOperationType();
        clearInterval(interval);
      }
    }, 100);
  }

  // treeControl = new NestedTreeControl<OperationTypeNode>(node => node.Children);
  // dataSource = new MatTreeNestedDataSource<OperationTypeNode>();


  hasChild = (_: number, node: OperationTypeNode) => {
    return !!node.Children && node.Children.length > 0;
  }

  OperationNodes: OperationTypeNode[];

  getOperationType() {
    this.message = 'Getting Operation Type...';
    this.references.getOperationType().then(resolve => {
      this.references.OPERATION_TYPE_DATA = resolve.Operations;
      // this.dataSource = new MatTreeNestedDataSource<OperationTypeNode>();
      this.OperationNodes = resolve.OperationNodes;
      this.message = null;
    }).catch(reject => {
      this.message = 'Error';
      if (reject) {
        this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
      }
    });


  }

  addOperationType() {
    this.references.addOperationTypeRelatedData().then(({Directions, PaymentMethods}) => {
      const dialog = this.app.dialogue('Templates', 'add_circle',
        'Create new Operation Type', null, null, {
          width: '40%',
          Theme: 'accent',
          Submit: 'Create'
        });
      dialog.componentInstance.FormGroup = this.app.formBuilder.group({
        Name: ['', Validators.required],
        PaymentMethod: ['', Validators.required],
        Direction: ['', Validators.required],
        Description: ['', Validators.required],
      });
      dialog.componentInstance.FormFields = [
        [
          {
            type: 'input',
            label: 'Name',
            control: 'Name'
          },
          {
            type: 'select',
            label: 'Payment Method',
            control: 'PaymentMethod',
            options: PaymentMethods,
          },
          {
            type: 'select',
            label: 'Direction',
            control: 'Direction',
            options: Directions,
          },
          {
            type: 'input',
            label: 'Description',
            control: 'Description',
          }
        ],
      ];
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const operation = {
            ...dialog.componentInstance.FormGroup.value,
          };
          this.references.addOperationType(operation).then(_ => {
            this.getOperationType();
          });
        }
      });
    });
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    // this.dataSource.filter = filterValue.trim().toLowerCase();
    // if (this.dataSource.paginator) {
    //   this.dataSource.paginator.firstPage();
    // }
  }

}
