import {AfterViewInit, Component} from '@angular/core';
import {
  AdminAreaService,
  Release,
  Scheduled
} from '../../../../_services/admin-area/admin-area.service';
import {MatTableDataSource} from '@angular/material/table';
import {AppService} from '../../../../_services/app/app.service';
import {WfmService} from '../../../../_services/wfm/wfm.service';
import {animate, state, style, transition, trigger} from "@angular/animations";
import {MatDialog} from "@angular/material/dialog";
import {AddFeeGroupDialogComponent} from "../../finance/fees/add-feegroup-dialog/add-fee-group-dialog.component";
import {ReleasesMetadataDialogComponent} from "./releases.metadata.dialog/releases.metadata.dialog.component";
import {ReleasesSystemDialogComponent} from "./releases.system.dialog/releases.system.dialog.component";

@Component({
  selector: 'app-releases',
  templateUrl: './releases.component.html',
  styleUrls: ['./releases.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({height: '0px', minHeight: '0'})),
      state('expanded', style({height: '*'})),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ]
})

export class ReleasesComponent implements AfterViewInit {
  RELEASES: Release[] = [];
  RELEASE_PATCHES: Release[] = [];
  dataColumns = ['Version', 'AuthId', 'TimeStamp', 'Indicators', 'Permissions', 'References', 'Scheduler', 'System', 'WFMProcesses', 'MetaData', 'Action'];
  dataSource = new MatTableDataSource<Release>(this.RELEASES);
  expandedRelease: Release;
  message: string;

  constructor(public app: AppService, public admin: AdminAreaService, public dialog: MatDialog) {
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

  expandRelease(release: Release | null) {
    this.RELEASE_PATCHES = [];
    if (release)
      this.getReleasesPatches(release.Version);
    this.expandedRelease = release;
  }

  getReleasesPatches(version: string) {
    this.admin.getReleasePatches(version).then(releasePatches => {
      this.RELEASE_PATCHES = releasePatches;
    })
  }

  makeFile(release: Release) {
    this.admin.makeReleaseFile(release.Version).then(fileId => {
      this.admin.getFile(`/files/${fileId}`);
    })
  }

  showMetadata(release: Release) {
    const dialogRef = this.dialog.open(ReleasesMetadataDialogComponent, {
      width: '60%',
      height: '70%',
      panelClass: 'dialog',
      data: {...release.ReleaseData["MetaData"]}
    });

    dialogRef.afterClosed().subscribe(metaData => {
      if (metaData) {
        this.admin.updateRelease(release.Version, {...release.ReleaseData, ...{MetaData: metaData}}).then()
      }
    });
  }


  showSystem(release: Release) {
    const dialogRef = this.dialog.open(ReleasesSystemDialogComponent, {
      width: '60%',
      height: '70%',
      panelClass: 'dialog',
      data: {...release.ReleaseData["System"]}
    });

    dialogRef.afterClosed().subscribe(system => {
      if (system) {
        this.admin.updateRelease(release.Version, {...release.ReleaseData, ...{System: system}}).then()
      }
    });
  }

  getReleases(More: boolean, Count: number) {
    this.message = 'Getting Data...';
    let Version = null;
    if (More) {
      Version = this.RELEASES[this.RELEASES.length - 1]?.Version;
    }
    this.admin.getAllRelease(Count, Version).then(result => {
      if (result.length <= 0) {
        this.app.say('accent', 'No more entries');
        this.message = null;
      } else {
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
        this.RELEASES.forEach(item => {
          item.TimeStamp = new Date(item.TimeStamp).toLocaleString('RU');
        });
        this.dataSource = new MatTableDataSource<Release>(this.RELEASES);
        this.message = null;
      }
    });
  }

  addRelease() {
    this.admin.createRelease().then(result => {
      this.RELEASES = this.RELEASES.map(release => {
        return {...release, IsBlocked: true};
      });
      result.TimeStamp = new Date(result.TimeStamp).toLocaleString('RU');
      this.RELEASES.unshift(result);
      this.dataSource = new MatTableDataSource<Release>(this.RELEASES);
    });


    // this.WFM.getWfmProcesses().then(processes => {
    //   const dialog = this.app.dialogue('Templates', 'construction',
    //     'Create Release', null, null, {
    //       width: '40%',
    //       Theme: 'accent',
    //       Submit: 'Release'
    //     });
    //   dialog.componentInstance.FormGroup = this.app.formBuilder.group({
    //     IsPatch: [false, Validators.required],
    //     AdapterConfiguration: [true, Validators.required],
    //     Indicators: [true, Validators.required],
    //     Permissions: [true, Validators.required],
    //     References: [true, Validators.required],
    //     Scheduler: [true, Validators.required],
    //     System: [true, Validators.required],
    //     WFMProcesses: [processes.map(value => value.Name)]
    //   });
    //   dialog.componentInstance.FormFields = [
    //     [
    //       {
    //         type: 'boolean',
    //         label: 'Adapter Configuration',
    //         control: 'AdapterConfiguration'
    //       }
    //     ],
    //     [
    //       {
    //         type: 'boolean',
    //         label: 'Indicators',
    //         control: 'Indicators'
    //       }
    //     ],
    //     [
    //       {
    //         type: 'boolean',
    //         label: 'Permissions',
    //         control: 'Permissions'
    //       }
    //     ],
    //     [
    //       {
    //         type: 'boolean',
    //         label: 'References',
    //         control: 'References'
    //       }
    //     ],
    //     [
    //       {
    //         type: 'boolean',
    //         label: 'Scheduler',
    //         control: 'Scheduler'
    //       }
    //     ],
    //     [
    //       {
    //         type: 'boolean',
    //         label: 'System',
    //         control: 'System'
    //       }
    //     ],
    //     [
    //       {
    //         type: 'select',
    //         label: 'Processes',
    //         control: 'WFMProcesses',
    //         options: processes,
    //         multiple: true,
    //         prop: 'Name'
    //       }
    //     ]
    //   ];
    //   dialog.afterClosed()
    //     .subscribe(() => {
    //       if (dialog.componentInstance.Submit) {
    //         const value = {
    //           ...dialog.componentInstance.FormGroup.value,
    //         };
    //         const Release = {
    //           IsPatch: value.IsPatch,
    //           WFMProcesses: {
    //             Enabled: value.WFMProcesses.length > 0,
    //             Processes: value.WFMProcesses
    //           },
    //           AdapterConfiguration: {
    //             Enabled: value.AdapterConfiguration
    //           },
    //           Scheduler: {
    //             Enabled: value.Scheduler
    //           },
    //           Permissions: {
    //             Enabled: value.Permissions
    //           },
    //           References: {
    //             Enabled: value.References
    //           },
    //           Indicators: {
    //             Enabled: value.Indicators
    //           },
    //           System: {
    //             Enabled: value.System
    //           },
    //           Scripts: {
    //             Enabled: true
    //           },
    //
    //         };
    //         this.admin.createRelease(Release).then(result => {
    //           this.RELEASES = this.RELEASES.map(release => {
    //             return {...release, IsBlocked: true};
    //           });
    //           result.TimeStamp = new Date(result.TimeStamp).toLocaleString('RU');
    //           this.RELEASES.unshift(result);
    //           this.dataSource = new MatTableDataSource<Release>(this.RELEASES);
    //         });
    //       }
    //     });
    // });
  }

  addReleasePatch() {
    // this.WFM.getWfmProcesses().then(processes => {
    //   const dialog = this.app.dialogue('Templates', 'auto_fix_high',
    //     'Create Patch', null, null, {
    //       width: '40%',
    //       Theme: 'accent',
    //       Submit: 'Patch'
    //     });
    //   dialog.componentInstance.FormGroup = this.app.formBuilder.group({
    //     IsPatch: [true, Validators.required],
    //     AdapterConfiguration: [false, Validators.required],
    //     Indicators: [false, Validators.required],
    //     Permissions: [false, Validators.required],
    //     References: [false, Validators.required],
    //     Scheduler: [false, Validators.required],
    //     System: [false, Validators.required],
    //     WFMProcesses: [[]]
    //   });
    //   dialog.componentInstance.FormFields = [
    //     [
    //       {
    //         type: 'boolean',
    //         label: 'Adapter Configuration',
    //         control: 'AdapterConfiguration'
    //       }
    //     ],
    //     [
    //       {
    //         type: 'boolean',
    //         label: 'Indicators',
    //         control: 'Indicators'
    //       }
    //     ],
    //     [
    //       {
    //         type: 'boolean',
    //         label: 'Permissions',
    //         control: 'Permissions'
    //       }
    //     ],
    //     [
    //       {
    //         type: 'boolean',
    //         label: 'References',
    //         control: 'References'
    //       }
    //     ],
    //     [
    //       {
    //         type: 'boolean',
    //         label: 'Scheduler',
    //         control: 'Scheduler'
    //       }
    //     ],
    //     [
    //       {
    //         type: 'boolean',
    //         label: 'System',
    //         control: 'System'
    //       }
    //     ],
    //     [
    //       {
    //         type: 'select',
    //         label: 'Processes',
    //         control: 'WFMProcesses',
    //         options: processes,
    //         multiple: true,
    //         prop: 'Name'
    //       }
    //     ],
    //   ];
    //   dialog.afterClosed()
    //     .subscribe(() => {
    //       if (dialog.componentInstance.Submit) {
    //         const value = {
    //           ...dialog.componentInstance.FormGroup.value,
    //         };
    //         const Release = {
    //           IsPatch: value.IsPatch,
    //           WFMProcesses: {
    //             Enabled: value.WFMProcesses.length > 0,
    //             Processes: value.WFMProcesses
    //           },
    //           AdapterConfiguration: {
    //             Enabled: value.AdapterConfiguration
    //           },
    //           Scheduler: {
    //             Enabled: value.Scheduler
    //           },
    //           Permissions: {
    //             Enabled: value.Permissions
    //           },
    //           References: {
    //             Enabled: value.References
    //           },
    //           Indicators: {
    //             Enabled: value.Indicators
    //           },
    //           System: {
    //             Enabled: value.System
    //           }
    //         };
    //         this.admin.createRelease(Release).then(result => {
    //           this.RELEASES = this.RELEASES.map(release => {
    //             return {...release, IsBlocked: true};
    //           });
    //           result.TimeStamp = new Date(result.TimeStamp).toLocaleString('RU');
    //           this.RELEASES.unshift(result);
    //           this.dataSource = new MatTableDataSource<Release>(this.RELEASES);
    //         });
    //       }
    //     });
    // });
  }

  blockRelease(release: Release) {
    const dialog = this.app.dialogue('Templates', 'verified',
      `Do you want to verified Release "${release.Version}" ?`, null,
      null, {
        width: '40%',
        Theme: 'accent',
        Submit: 'Verified'
      });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.admin.blockRelease(release.Version).then(result => {
          Object.assign(release, result);
        });
      }
    });
  }

  deleteRelease(release: Release) {
    const dialog = this.app.dialogue('Templates', 'delete_forever',
      `Do you want to delete Release "${release.Version}" ?`, null,
      null, {
        width: '40%',
        Theme: 'warn',
        Submit: 'Delete'
      });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.admin.deleteRelease(release.Version).then(() => {
          this.RELEASES.forEach((item, i) => {
            if (item.Version === release.Version) {
              this.RELEASES.splice(i, 1);
              this.dataSource = new MatTableDataSource<Release>(this.RELEASES);
            }
          });
        });
      }
    });
  }

  applyDataSourceFilter(filterValue: string, dataSource: MatTableDataSource<any>) {
    dataSource.filterPredicate =
      (data: Scheduled, filters: string) => {
        const matchFilter = [];
        const filterArray = filters.split('+');
        const columns = (<any>Object).values(data);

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
