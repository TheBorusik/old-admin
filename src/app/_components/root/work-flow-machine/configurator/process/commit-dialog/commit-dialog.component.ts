import {Component, Inject} from '@angular/core';
import {CodeModel, ProcessModel, WfmService} from "../../../../../../_services/wfm/wfm.service";
import {MAT_DIALOG_DATA, MatDialogRef} from "@angular/material/dialog";
import {AppService} from "../../../../../../_services/app/app.service";
import {EditClassDialogComponentData} from "../edit-class-dialog/edit-class-dialog.component";
import {MatTableDataSource} from "@angular/material/table";
import {SelectionModel} from "@angular/cdk/collections";

export interface CommitDialogComponentData {

}

@Component({
  selector: 'app-commit-dialog',
  templateUrl: './commit-dialog.component.html',
  styleUrls: ['./commit-dialog.component.scss']
})
export class CommitDialogComponent {

  Branch: string;
  dataSource: MatTableDataSource<ProcessModel>;
  selection = new SelectionModel<ProcessModel>(true, []);
  displayedColumns = ['select', 'Category', 'Name', 'TypeName'];

  constructor(public dialogRef: MatDialogRef<CommitDialogComponent>,
              public app: AppService,
              public wfm: WfmService,
              @Inject(MAT_DIALOG_DATA)
              public data: EditClassDialogComponentData) {

    this.dataSource = new MatTableDataSource<ProcessModel>();
  }

  ngOnInit(): void {
    this.wfm.getChangedProcessModels().then(({Branch, Models}) => {
      this.Branch = Branch;
      this.dataSource.data = Models;
    });
  }


  onSubmit(): void {
    const dialog = this.app.dialogue('Templates', 'not_started',
      `Commit process to branch + ${this.wfm.Branch.Name} ?`, null, null, {
        width: '30%',
        Theme: 'accent',
        Submit: 'Commit'
      });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      Message: ['WorkflowConfigurator']
    });
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'textarea',
          label: 'Message',
          control: 'Message',
          rows: 8
        },
      ]
    ];
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const message = dialog.componentInstance.FormGroup.get('Message').value;
        let names = this.selection.selected.map(x => x.TypeName);
        this.wfm.commitProcessAssembly(names, message).then(_ => {
          this.dialogRef.close(true)
        })
      }
    });
  }


  /** Whether the number of selected elements matches the total number of rows. */
  isAllSelected() {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.filteredData.length;
    return numSelected === numRows;
  }

  /** Selects all rows if they are not all selected; otherwise clear selection. */
  toggleAllRows() {
    if (this.isAllSelected()) {
      this.selection.clear();
      return;
    }

    this.selection.select(...this.dataSource.filteredData);
  }

  /** The label for the checkbox on the passed row */
  checkboxLabel(row?: ProcessModel): string {
    if (!row) {
      return `${this.isAllSelected() ? 'deselect' : 'select'} all`;
    }
    return `${this.selection.isSelected(row) ? 'deselect' : 'select'}`;
  }

  filterProcess(value: string) {
    this.dataSource.filter = value.trim().toLowerCase();
  }
}
