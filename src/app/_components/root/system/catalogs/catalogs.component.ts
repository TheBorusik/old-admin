import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {
  AuthAdapterService, CatalogContent, CatalogTree, CatalogTreeNode,
  Permission,
  PermissionCatalog,
  PermissionTree
} from '../../../../_services/auth-adapter/auth-adapter.service';
import {FlatTreeControl, NestedTreeControl} from '@angular/cdk/tree';
import {AppService} from '../../../../_services/app/app.service';
import {MatTableDataSource} from '@angular/material/table';
import {MatTree, MatTreeFlatDataSource, MatTreeFlattener} from "@angular/material/tree";
import {Validators} from "@angular/forms";
import {
  AddUpdateDeleteDialogComponent
} from "../../crud/generic-editor/add-update-delete-dialog/add-update-delete-dialog.component";
import {MatDialog} from "@angular/material/dialog";
import {AddCatalogContentDialogComponent} from "./add-catalog-content-dialog/add-catalog-content-dialog.component";

@Component({
  selector: 'app-catalogs',
  templateUrl: './catalogs.component.html',
  styleUrls: ['./catalogs.component.scss']
})

export class CatalogsComponent implements OnInit, AfterViewInit {
  expandedNodeSet: Set<number>;
  message: string;
  dragging: CatalogTreeNode;
  dropped: CatalogTreeNode;

  private _transformer = (node: CatalogTree, level: number) => {
    return {
      ...node,
      expandable: !!node.Nodes && node.Nodes.length > 0,
      level: level,
    };
  };


  treeControl = new FlatTreeControl<CatalogTreeNode>(
    node => node.level,
    node => node.expandable,
  );

  treeFlattener = new MatTreeFlattener(this._transformer,
    node => node.level,
    node => node.expandable,
    node => node.Nodes,
  );

  dataSource = new MatTreeFlatDataSource(this.treeControl, this.treeFlattener, []);

  hasChild = (_: number, node: CatalogTreeNode) => node.expandable;

  constructor(public app: AppService, public authAdapter: AuthAdapterService, public dialog: MatDialog) {
    this.app.MenuActive = 'system';
    this.app.MenuActiveItem = 'catalogs';
  }


  ngOnInit(): void {

  }

  ngAfterViewInit() {
    this.app.navigate('home/system/catalogs');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getTree();
        clearInterval(interval);
      }
    }, 100);
  }

  private saveExpandedNode(): void {
    const _expandedNodes = this.treeControl.dataNodes?.filter(node => {
      return this.treeControl.isExpanded(node);
    }).map((node) => node.CatalogId);
    this.expandedNodeSet = new Set(_expandedNodes || []);
  }

  restoreExpandedNode(catalogId?: number): void {
    this.treeControl.dataNodes?.forEach((node) => {
      if (node.Type === 'Catalog') {
        if (this.expandedNodeSet.has(node.CatalogId)) {
          this.treeControl.expand(node);
        }
        if (catalogId && node.CatalogId == catalogId) {
          this.treeControl.expand(node);
        }
      }
    });
  }

  getTree(catalogId?: number) {
    this.saveExpandedNode();
    this.authAdapter.getCatalogsTree().then(resolve => {
      this.authAdapter.CatalogTree = resolve;
      this.dataSource.data = resolve;
      this.restoreExpandedNode(catalogId);

    });
  }

  addCatalog(catalog ?: CatalogTree) {
    const title = catalog ? `Add new child catalog to '${catalog.Name}'` : ` Add new root catalog`;
    const dialog = this.app.dialogue('InputRequestTow', 'create_new_folder', title, null, null, {
      InputOne: 'Name',
      InputTow: 'Description',
      width: '600px'
    });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const Name = dialog.componentInstance.InputRequestTow.get('InputOne').value;
        const Description = dialog.componentInstance.InputRequestTow.get('InputTow').value;
        this.authAdapter.addCatalog(Name, catalog?.CatalogId).then(() => {
          this.getTree(catalog?.CatalogId);
        });
      }
    });
  }

  editCatalog(Catalog: PermissionCatalog) {
    const dialog = this.app.dialogue('InputRequestTow', 'edit_note', 'Edit Catalog', 'Id ' + Catalog.CatalogId, null,
      {
        InputOne: 'Name',
        InputTow: 'Description'
      });
    dialog.afterOpened().subscribe(() => {
      dialog.componentInstance.InputRequestTow.get('InputOne').setValue(Catalog.Name);
      dialog.componentInstance.InputRequestTow.get('InputTow').setValue(Catalog.Description);
    });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const Name = dialog.componentInstance.InputRequestTow.get('InputOne').value;
        const Description = dialog.componentInstance.InputRequestTow.get('InputTow').value;
        // this.authAdapter.addCatalogContent(Catalog.CatalogId, Name, Description, Catalog.ParentId).then(() => {
        //   this.getTree();
        // });
      }
    });
  }

  addCatalogContent(catalog: CatalogTree) {
    const title = `Add New Content to ${catalog.CatalogId}-${catalog.Name} catalog`
    const dialog = this.app.dialogue('Templates', 'add_circle', title, null, null, {
      width: '40%',
      Theme: 'accent',
      Submit: 'Create'
    });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      Model: ['', Validators.required],
      Title: ['', Validators.required],
      ContentId: ['', Validators.required],
    });
    dialog.componentInstance.FormFields = [
      [
        {type: 'input', label: 'Model', control: 'Model'},
        {type: 'input', label: 'Title', control: 'Title'},
        {type: 'number', label: 'ContentId', control: 'ContentId'},
      ],
    ];
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        if (dialog.componentInstance.Submit) {
          const {Model, Title, ContentId} = dialog.componentInstance.FormGroup.value
          this.authAdapter.addCatalogContent(Model, Title, catalog.CatalogId, ContentId).then(() => {
            this.getTree(catalog.CatalogId);
          });
        }
      }
    });
  }

  addCatalogContents(catalog: CatalogTree) {

    const dialogRef = this.dialog.open(AddCatalogContentDialogComponent, {
      width: '90%',
      height: '90%',
      panelClass: 'dialog',
      data: {
        catalog
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result.Submit) {
        console.log(result.Models);
        this.getTree();
      }
    });



  }

  deleteCatalog(node: CatalogTree) {
    const dialog = this.app.dialogue('SubmitWarn', 'delete_forever', `Delete Catalog Id ${node.CatalogId} -${node.Name}?`, null, null, {Submit: 'Delete'});
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.authAdapter.deleteCatalog(node.CatalogId).then(resolve => {
          if (resolve === 'Success') {
            this.getTree();
          }
        });
      }
    });
  }

  deleteCatalogContent(node: CatalogTree) {
    const dialog = this.app.dialogue('SubmitWarn', 'delete_forever', `Delete Catalog Content '${node.Name}?`, null, null, {Submit: 'Delete'});
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.authAdapter.deleteCatalogContent(node.Data["Id"]).then(resolve => {
          if (resolve === 'Success') {
            this.getTree();
          }
        });
      }
    });
  }


  private setDraggable = (node: CatalogTreeNode) => {
    this.dragging = node;
  }

  private setHovered = (node: CatalogTreeNode) => {
    this.dropped = node;
  }

  dragStart = (node: CatalogTreeNode) => {
    this.setDraggable(node);
  }


  dragEnd = (node: CatalogTreeNode) => {
    if (this.dropped) {
      if (node.Type === 'Catalog') {
        this.authAdapter.moveCatalog(this.dropped.CatalogId, this.dragging.CatalogId).then(resolve => {
          if (resolve === 'Success') {
            this.getTree();
          }
        });
      }
      if (node.Type === 'Content') {
        this.authAdapter.moveCatalogContent(this.dropped.CatalogId, this.dragging.Data["Id"]).then(resolve => {
          if (resolve === 'Success') {
            this.getTree();
          }
        });
      }
    }
    this.setHovered(null);
    this.setDraggable(null);
  }

  expandInterval: any;
  dragHover = (node: CatalogTreeNode) => {
    if (this.dragging) {
      if (node.Type === 'Catalog' && !this.treeControl.isExpanded(node)) {
        this.expandInterval = setTimeout(() => {
          this.treeControl.expand(node);
          this.saveExpandedNode();
        }, 500)

      }
      this.setHovered(node);
    }
  }

  dragHoverEnd = (node: CatalogTreeNode) => {
    clearInterval(this.expandInterval);
    this.setHovered(null);
  }


  applyFilter(event: any) {

  }
}

