import {Component, Inject, OnInit} from '@angular/core';
import {MatTableDataSource} from "@angular/material/table";
import {MatDialog, MatDialogRef, MAT_DIALOG_DATA} from "@angular/material/dialog";
import {AppService} from "../../../../../_services/app/app.service";
import {ReleasesService} from "../../../../../_services/releases/releases.service";
import {Release, StageBase} from "../releases.component";
import {SelectionModel} from "@angular/cdk/collections";

interface AggregateReleasesDialogData {
  release: Release | null;
}

@Component({
  selector: 'app-aggregate-releases-dialog',
  templateUrl: './aggregate-releases-dialog.component.html',
  styleUrls: ['./aggregate-releases-dialog.component.scss']
})
export class AggregateReleasesDialogComponent implements OnInit {
  dataSource = new MatTableDataSource<Release>([]);
  dataColumns = ['Select', 'Id', 'Version', 'Jira', 'CreatedBy', 'Validation'];
  selection = new SelectionModel<Release>(true, []);

  private isLoadingReleases = true;
  private isValidatingReleases = false;
  private aggregatedReleasesIds: Set<number>;

  constructor(public dialogRef: MatDialogRef<AggregateReleasesDialogComponent>,
              @Inject(MAT_DIALOG_DATA)
              public data: AggregateReleasesDialogData,
              public app: AppService,
              public dialog: MatDialog,
              public releaseService: ReleasesService
  ) {}

  public get isLoaderVisible(): boolean {
    return this.isLoadingReleases || this.isValidatingReleases;
  }

  public get loaderText(): string {
    if (this.isLoadingReleases) {
      return 'Loading releases...';
    }

    if (this.isValidatingReleases) {
      return 'Validating releases...';
    }

    return '';
  }

  public get tableTitle(): string {
    if (!this.releaseToEdit) {
      return 'AGGREGATE RELEASES';
    }

    return `EDIT AGGREGATE RELEASE ${this.releaseToEdit.Id}`;
  }

  public get submitButtonText(): string {
    return this.releaseToEdit ? 'Save' : 'Create';
  }

  public get isSubmitButtonEnabled(): boolean {
    const selectedCount = this.selection.selected.length;

    return this.releaseToEdit ? (selectedCount > 0) : (selectedCount > 1);
  }

  private get releaseToEdit(): Release | null {
    return this.data.release;
  }

  ngOnInit(): void {
    this.requestTableData();
  }

  checkIsReleaseHasErrors(release: Release): boolean {
    return release.LiveErrors?.length !== 0;
  }

  checkIsReleaseCheckboxDisabled(release: Release): boolean {
    if (!this.releaseToEdit || !this.aggregatedReleasesIds.has(release.Id)) {
      return this.checkIsReleaseHasErrors(release);
    }

    return this.checkIsReleaseHasErrors(release) && !this.selection.isSelected(release);
  }

  toggleReleaseSelection(release: Release): void {
    this.selection.toggle(release);
  }

  showErrors(release: Release) {
    const errors: string[] = release.LiveErrors || [];

    if (errors.length === 0) {
      return;
    }

    this.app.dialogue('CodeMirror', 'launch', 'Release ' + release.Id, 'Live Errors', null, {
      CodeMirror: JSON.stringify(errors, null, 4),
      Language: 'json',
      width: '70%',
      height: '70%',
      Submit: 'OK'
    });
  }

  submit() {
    const releasesIds: number[] = this.selection.selected.map(release => release.Id);

    this.dialogRef.close({ releasesIds });
  }

  getJiraTaskName(url: string) {
    return url.split(";").map(x => x.substring(x.length - 4));
  }

  private async requestTableData(): Promise<void> {
    let allReleases: Release[];

    try {
      allReleases = await this.releaseService.getAggregateRelatedData(this.releaseToEdit?.Id);

      this.isLoadingReleases = false;
      this.isValidatingReleases = true;

      await Promise.all(allReleases.map(release => this.validateRelease(release)));
    } catch (err) {
      console.log(err);
    } finally {
      this.isLoadingReleases = false;
      this.isValidatingReleases = false;

      if (!allReleases) {
        return;
      }

      if (this.releaseToEdit) {
        this.aggregatedReleasesIds = new Set<number>();

        for (const stage of this.releaseToEdit.ReleaseData.Stages) {
          this.aggregatedReleasesIds.add(stage.ReleaseId);
        }

        const aggregatedReleases: Release[] = allReleases.filter(release => this.aggregatedReleasesIds.has(release.Id));

        this.selection.setSelection(...aggregatedReleases);
      }

      this.dataSource.data = allReleases;
    }
  }

  private async validateRelease(release: Release): Promise<void> {
    const result = await this.releaseService.isReleaseReadyToBuild(release.Id);

    release.LiveErrors = result.Errors;
  }
}
