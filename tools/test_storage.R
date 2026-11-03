source("shiny-app/R/storage.R")
directory<-tempfile("tb-storage-")
store<-open_store(directory)
proposal<-list(request_id="storage_test_20261103",action="add",type="laboratory",name="Servicio de prueba",province="Santa Fe",city="Santa Fe",address="Dirección de prueba",sector="unknown",complexity="unknown",reception="unknown",consent=TRUE,contributor_email="qa@example.invalid")
identifier<-save_contribution(store,proposal)
stopifnot(identical(identifier,save_contribution(store,proposal)))
files<-list.files(store$contributions,pattern="^record\\.json$",full.names=TRUE,recursive=TRUE)
stopifnot(length(files)==1,read_record(files[1])$status=="pending",length(published_services(store))==0L)
bad<-proposal;bad$request_id<-"storage_test_denied";bad$consent<-FALSE
stopifnot(inherits(try(save_contribution(store,bad),silent=TRUE),"try-error"))
bad<-proposal;bad$request_id<-"storage_test_coordinates";bad$lat<-"-90";bad$lon<-"-180"
stopifnot(inherits(try(save_contribution(store,bad),silent=TRUE),"try-error"))
store<-open_store(directory)
stopifnot(length(list.files(store$contributions))==1)
# A published record is stored separately from private author contact fields.
atomic_json(list(id="verified-test",name="Public example",demo=FALSE),file.path(store$services,"verified-test.json"),create_only=TRUE)
stopifnot(length(published_services(store))==1L,nzchar(services_stamp(store)))
cat("Verified atomic file storage, idempotence, pending-only contributions, validation, persistence and separate public records.\n")
