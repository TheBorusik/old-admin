import {Component, OnInit, ViewChild} from '@angular/core';
import {AdminAreaService, Process, Version} from '../../../_services/adminArea/admin-area.service';
import {MatTableDataSource} from '@angular/material/table';
import {MatAccordion} from '@angular/material/expansion';

@Component({
  selector: 'app-wfm',
  templateUrl: './wfm.component.html',
  styleUrls: ['./wfm.component.scss'],
})
export class WfmComponent implements OnInit {
  ELEMENT_DATA: Process[] = [];
  dataSource = new MatTableDataSource<Process>(this.ELEMENT_DATA);
  @ViewChild(MatAccordion) accordion: MatAccordion;

  constructor(public adminArea: AdminAreaService) {
  }

  ngOnInit(): void {
    this.getData();
  }

  getData() {
    this.adminArea.getWfmProcesses().then((result: Process[]) => {
      console.log(result);
      this.ELEMENT_DATA = result['Processes'];
      this.dataSource = new MatTableDataSource<Process>(this.ELEMENT_DATA);
    });
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }

  editProcess(process, version) {
    console.log('edit ' + process, version);
  }

  lockProcessVersion(process: Process, version: Version) {
    this.adminArea.lockProcess(process.Name, version.Version).then(result => {
      if (result === 'Success') {
        version.Locked = true;
      }
      console.log(result);
    });
  }

  enableProcessVersion(process: Process, version: Version, isEnable: boolean) {
    const Enable = !isEnable;
    this.adminArea.enableProcess(process.Name, version.Version, Enable).then(result => {
      if (result === 'Success') {
        version.Enable = Enable;
      }
      console.log(result);
    });
  }


  setDefaultProcessVersion(process: Process, version: Version) {
    if (version.IsDefault) {
      return;
    } else {
      console.log('set default ' + process.Name, version.Version);
    }
  }

}
