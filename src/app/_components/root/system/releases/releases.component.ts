import {AfterViewInit, Component} from '@angular/core';
import {AdminAreaService, Release, Scheduled} from '../../../../_services/admin-area/admin-area.service';
import {MatTableDataSource} from '@angular/material/table';
import {AppService} from '../../../../_services/app/app.service';
import {animate, state, style, transition, trigger} from '@angular/animations';
import {MatDialog} from '@angular/material/dialog';
import {
  getScriptNameInternal,
  ReleasesMetadataDialogComponent
} from './releases.metadata.dialog/releases.metadata.dialog.component';
import {ReleasesSystemDialogComponent} from './releases.system.dialog/releases.system.dialog.component';
import {ReleasesProcessesDialogComponent} from "./releases.processes.dialog/releases.processes.dialog.component";
import {Validators} from "@angular/forms";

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
  RELEASES: Release[]
  RELEASE_PATCHES: Release[];
  dataColumns = ['Version', 'AuthId', 'TimeStamp', 'Instruction', 'ReleaseData', 'Indicators', 'Permissions', 'References', 'Scheduler', 'Configurations', 'Processes', 'MetaData', 'Action'];
  dataSource: MatTableDataSource<Release>;
  expandedRelease: Release;
  message: string;

  constructor(public app: AppService, public admin: AdminAreaService, public dialog: MatDialog) {
    this.app.MenuActive = 'system';
    this.app.MenuActiveItem = 'releases';
    this.RELEASES = [];
    this.RELEASE_PATCHES = [];
    this.dataSource = new MatTableDataSource<Release>(this.RELEASES);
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
    if (release) {
      this.getReleasesPatches(release.Version);
    }
    this.expandedRelease = release;
  }

  getReleasesPatches(version: string) {
    this.admin.getReleasePatches(version).then(releasePatches => {
      this.RELEASE_PATCHES = releasePatches;
    });
  }

  makeFile(release: Release) {
    this.admin.makeReleaseFile(release.Version).then(result => {
      if (release.ParentRelease) {
        this.getReleasesPatches(release.ParentRelease);
      } else {
        this.getReleases(false, 10)
      }
    });
  }

  showMetadata(release: Release) {
    this.dialog.open(ReleasesMetadataDialogComponent, {
      width: '60%',
      panelClass: 'dialog',
      data: {Release: release}
    });
  }

  showSystem(release: Release) {
    this.dialog.open(ReleasesSystemDialogComponent, {
      width: '60%',
      panelClass: 'dialog',
      data: {Release: release}
    });
  }

  showProcesses(release: Release) {
    this.dialog.open(ReleasesProcessesDialogComponent, {
      width: '60%',
      panelClass: 'dialog',
      data: {Release: release}
    });
  }

  showReleaseData(release: Release) {
    const dialog = this.app.dialogue('Templates', 'build', `Change release data`, null, null, {
      width: '20%',
      Theme: 'warn',
      Submit: 'Update'
    });

    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      Scheduler: [release['ReleaseData']['Scheduler'], Validators.required],
      Indicators: [release['ReleaseData']['Indicators'], Validators.required],
      Permissions: [release['ReleaseData']['Permissions'], Validators.required],
      ReferencesData: [release['ReleaseData']['ReferencesData'], Validators.required],
      Configurations: [release['ReleaseData']['Configurations'], Validators.required],
      Processes: [release['ReleaseData']['Processes'], Validators.required],
      MetaData: [release['ReleaseData']['MetaData'], Validators.required],

    });
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'toggle',
          label: 'Scheduler',
          control: 'Scheduler',
        }
      ],
      [
        {
          type: 'toggle',
          label: 'Indicators',
          control: 'Indicators',
        },
      ],
      [
        {
          type: 'toggle',
          label: 'Permissions',
          control: 'Permissions',
        }
      ],
      [
        {
          type: 'toggle',
          label: 'ReferencesData',
          control: 'ReferencesData',
        },
      ],
      [
        {
          type: 'toggle',
          label: 'Configurations',
          control: 'Configurations',
        },
      ],
      [
        {
          type: 'toggle',
          label: 'Processes',
          control: 'Processes',
        },
      ],
      [
        {
          type: 'toggle',
          label: 'MetaData',
          control: 'MetaData',
        },
      ],
    ];

    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.admin.updateRelease(release.Version, dialog.componentInstance.FormGroup.value).then(result => {
          if (release.ParentRelease) {
            this.getReleasesPatches(release.ParentRelease)
          } else {
            this.getReleases(false, 10)
          }
        });
      }
    });
  }

  showInstruction(release: Release) {
    this.admin.getReleaseMetaDataRelatedData(release.Version).then(result => {
      const dialog = this.app.dialogue('EditCodeMirror', 'launch', 'Release', 'Instruction', null, {
        CodeMirror: release.Instruction,
        KeyWords: result.Scripts.map(x => getScriptNameInternal(release.Version, x.TableName, x.ScriptName)),
        Language: 'html',
        width: '70%',
        height: '70%',
        Submit: 'Save'
      });
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          release.Instruction = dialog.componentInstance.additional['CodeMirror'];
          this.admin.updateReleaseInstruction(release.Version, release.Instruction).then(result => {
          })
        }
      });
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
        this.dataSource.data = this.RELEASES;
        this.message = null;
      }
    });
  }

  addRelease() {
    this.admin.createRelease().then(result => {
      result.TimeStamp = new Date(result.TimeStamp).toLocaleString('RU');
      this.RELEASES.unshift(result);
      this.dataSource.data = this.RELEASES;
    });
  }

  addReleasePatch() {
    this.admin.createReleasePatch().then(result => {
      if (this.expandedRelease == null) {
        this.expandRelease(this.RELEASES.find(x => x.Version == result.ParentRelease));
      } else {
        this.getReleasesPatches(this.expandedRelease.Version);
      }
    });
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
          if (!release.ParentRelease) {
            this.RELEASES.forEach((item, i) => {
              if (item.Version === release.Version) {
                this.RELEASES.splice(i, 1);
                this.dataSource.data = this.RELEASES;
              }
            });
          } else {
            this.getReleasesPatches(release.ParentRelease);
          }
        });
      }
    });
  }
}
