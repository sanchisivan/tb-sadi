open_store <- function(path=Sys.getenv("TB_SADI_DATA_DIR", unset=file.path(normalizePath(getwd()), "private"))) {
  if(!dir.exists(path)) dir.create(path, recursive=TRUE, mode="0700")
  if(!dir.exists(path)) stop("No se pudo inicializar el almacenamiento de aportes.")
  store<-list(path=normalizePath(path),contributions=file.path(path,"contributions"),services=file.path(path,"services"))
  for(directory in c(store$contributions,store$services)) if(!dir.exists(directory)) dir.create(directory,mode="0700")
  store
}

atomic_json <- function(value,path,create_only=FALSE) {
  temporary<-tempfile(".pending-",tmpdir=dirname(path))
  on.exit(unlink(temporary),add=TRUE)
  writeLines(as.character(jsonlite::toJSON(value,auto_unbox=TRUE,null="null")),temporary,useBytes=TRUE)
  Sys.chmod(temporary,mode="0600")
  if(create_only&&file.exists(path)) return(invisible(FALSE))
  success<-file.rename(temporary,path)
  if(!success && !(create_only&&file.exists(path))) stop("No se pudo guardar el aporte de manera segura.",call.=FALSE)
  invisible(success)
}

read_record <- function(path) jsonlite::fromJSON(path,simplifyVector=FALSE)

clean_text <- function(value, name, max_length=300, required=FALSE) {
  if(is.null(value)) value <- ""
  if(!is.character(value) || length(value)!=1L || is.na(value)) stop(paste("Revisá el campo",name),call.=FALSE)
  value <- trimws(value)
  if(nchar(value,type="chars")>max_length) stop(paste("El campo",name,"es demasiado largo."),call.=FALSE)
  if(required && !nzchar(value)) stop(paste("Completá el campo",name),call.=FALSE)
  if(grepl("[[:cntrl:]]",gsub("[\r\n\t]","",value))) stop("El aporte contiene caracteres no admitidos.",call.=FALSE)
  value
}

save_contribution <- function(connection, request) {
  if(!is.list(request)) stop("El aporte no tiene un formato válido.",call.=FALSE)
  if(!isTRUE(request$consent)) stop("Confirmá que compartís información profesional autorizada.",call.=FALSE)
  if(nzchar(clean_text(request$website_trap,"validación",100))) stop("No se pudo validar el envío.",call.=FALSE)
  request_id <- clean_text(request$request_id,"identificador",80,TRUE)
  if(!grepl("^[A-Za-z0-9_-]{12,80}$",request_id)) stop("Identificador de envío inválido.",call.=FALSE)
  request_directory<-file.path(connection$contributions,request_id)
  destination<-file.path(request_directory,"record.json")
  if(file.exists(destination)) return(read_record(destination)$id)
  payload <- list()
  required <- c("action","type","name","province","city","address")
  keys <- c(required,"service_id","sector","complexity","practices","reception","public_contact","source","notes","lat","lon")
  for(key in keys) payload[[key]] <- clean_text(request[[key]],key,if(key=="notes") 1800 else 350,key %in% required)
  if(!payload$action %in% c("add","correct","remove")) stop("Tipo de aporte inválido.",call.=FALSE)
  if(!payload$type %in% c("laboratory","professional","center","reference")) stop("Tipo de servicio inválido.",call.=FALSE)
  if(!payload$sector %in% c("public","private","social","unknown")) stop("Sector inválido.",call.=FALSE)
  if(!payload$complexity %in% c("basic","intermediate","reference","unknown")) stop("Complejidad inválida.",call.=FALSE)
  if(!payload$reception %in% c("patients","samples","both","unknown")) stop("Modalidad inválida.",call.=FALSE)
  if(nzchar(payload$lat) || nzchar(payload$lon)) {
    latitude <- suppressWarnings(as.numeric(payload$lat)); longitude <- suppressWarnings(as.numeric(payload$lon))
    if(!is.finite(latitude)||!is.finite(longitude)||latitude< -56||latitude> -21||longitude< -74||longitude> -53) stop("Revisá las coordenadas del servicio en Argentina.",call.=FALSE)
  }
  if(nzchar(payload$source) && !grepl("^https?://",payload$source,ignore.case=TRUE)) stop("La fuente debe ser un enlace http o https.",call.=FALSE)
  author <- clean_text(request$contributor_name,"nombre del colaborador",180)
  email <- clean_text(request$contributor_email,"correo del colaborador",254)
  if(nzchar(email)&&!grepl("^[^[:space:]@]+@[^[:space:]@]+\\.[^[:space:]@]+$",email)) stop("Revisá el correo de contacto.",call.=FALSE)
  identifier <- paste0("TB-",format(Sys.time(),"%Y%m%d"),"-",paste(sample(c(LETTERS,0:9),10,replace=TRUE),collapse=""))
  record<-list(id=identifier,request_id=request_id,created_at=format(Sys.time(),tz="UTC",usetz=TRUE),status="pending",payload=payload,contributor_name=author,contributor_email=email)
  if(!dir.create(request_directory,mode="0700",showWarnings=FALSE)) {
    if(file.exists(destination))return(read_record(destination)$id)
    stop("Este envío ya está en proceso. Esperá unos segundos antes de reintentar.",call.=FALSE)
  }
  atomic_json(record,destination)
  read_record(destination)$id
}

published_services <- function(connection) {
  files<-list.files(connection$services,pattern="^[A-Za-z0-9_-]+\\.json$",full.names=TRUE)
  lapply(files,read_record)
}

services_stamp <- function(store) {
  files<-list.files(store$services,pattern="^[A-Za-z0-9_-]+\\.json$",full.names=TRUE)
  if(!length(files)) return("")
  info<-file.info(files)
  paste(files,info$size,as.numeric(info$mtime),collapse=";")
}
