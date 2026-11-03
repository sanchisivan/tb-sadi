# Run inside shiny-app with authorized server access. No review API is public.
source("R/storage.R")
store<-open_store()
files<-list.files(store$contributions,pattern="^record\\.json$",full.names=TRUE,recursive=TRUE)
records<-lapply(files,read_record)
args<-commandArgs(TRUE)
if(!length(args)||args[1]=="list") {
  public_review<-lapply(records,function(record)record[c("id","created_at","status","payload")])
  cat(jsonlite::toJSON(public_review,pretty=TRUE,auto_unbox=TRUE))
} else {
  stopifnot(length(args)>=4)
  matches<-which(vapply(records,function(record)identical(record$id,args[2]),logical(1)))
  stopifnot(length(matches)==1)
  index<-matches[1];record<-records[[index]];stopifnot(record$status=="pending")
  if(args[1]=="approve") {
    service<-record$payload
    if(!grepl("^https?://",args[4]))stop("A public verification source is required.")
    if(service$action=="remove")stop("Deactivation requires a reviewed update of the published record; no deletion is automatic.")
    lat<-suppressWarnings(as.numeric(service$lat));lon<-suppressWarnings(as.numeric(service$lon))
    stopifnot(is.finite(lat),is.finite(lon),lat>= -56,lat<= -21,lon>= -74,lon<= -53)
    identifier<-if(service$action=="correct"&&nzchar(service$service_id))service$service_id else paste0("service-",record$id)
    if(startsWith(identifier,"demo-"))stop("Create a new real service; a demo cannot become verified.")
    stopifnot(grepl("^[A-Za-z0-9_-]+$",identifier))
    service$id<-identifier;service$lat<-lat;service$lon<-lon;service$demo<-FALSE;service$status<-"verified";service$source<-args[4]
    service$reviewed_at<-format(Sys.time(),tz="America/Argentina/Buenos_Aires",usetz=TRUE)
    labels<-c(molecular="prueba molecular",culture="cultivo",microscopy="baciloscop",consultation="consulta",reference="referente")
    text<-tolower(service$practices);service$practices<-as.list(names(labels)[vapply(labels,function(label)grepl(label,text,fixed=TRUE),logical(1))])
    public_fields<-c("id","name","type","sector","complexity","province","city","lat","lon","practices","reception","address","public_contact","source","demo","status","reviewed_at")
    service<-service[public_fields]
    atomic_json(service,file.path(store$services,paste0(identifier,".json")))
    record$status<-"approved";record$review_note<-args[4]
  } else if(args[1]=="reject") {record$status<-"rejected";record$review_note<-args[4]}
  else stop("Unknown operation: list, approve or reject")
  record$reviewed_by<-args[3];record$reviewed_at<-format(Sys.time(),tz="UTC",usetz=TRUE)
  atomic_json(record,files[index]);cat("Reviewed:",record$id,"\n")
}
